import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, LoaderCircle, Printer, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getBusinessReportsAction } from '@/admin/actions/get-business-reports.action';
import { Button } from '@/components/ui/button';

declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable?: { finalY: number };
  }
}

const currency = (amount: number) =>
  new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency: 'BOB',
    maximumFractionDigits: 2,
  }).format(amount);

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  processed: 'Procesado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('es-BO', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));

export const BusinessReportsModal = ({ onClose }: { onClose: () => void }) => {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'business-reports'],
    queryFn: getBusinessReportsAction,
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const downloadPdf = () => {
    if (!data) return;

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 14;
    const tableStyles = {
      theme: 'grid' as const,
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 2.5,
        overflow: 'linebreak' as const,
      },
      headStyles: {
        fillColor: [30, 64, 175] as [number, number, number],
        textColor: 255,
      },
      margin: { left: margin, right: margin },
    };

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text('Reporte del negocio - KLukStore', margin, 18);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.setTextColor(100);
    pdf.text(
      `Generado: ${new Date(data.generatedAt).toLocaleString('es-BO', { timeZone: 'America/La_Paz' })}`,
      margin,
      25,
    );
    pdf.setTextColor(0);

    autoTable(pdf, {
      ...tableStyles,
      startY: 31,
      head: [['Indicador', 'Valor']],
      body: [
        ['Ventas registradas (BOB)', currency(data.summary.revenue)],
        ['Pedidos registrados', String(data.summary.totalOrders)],
        ['Pedidos no cancelados', String(data.summary.salesOrders)],
        ['Pedidos cancelados', String(data.summary.cancelledOrders)],
        ['Ticket promedio (BOB)', currency(data.summary.averageOrderValue)],
        ['Clientes con pedidos', String(data.summary.customers)],
      ],
    });

    const section = (title: string) => {
      const startY = (pdf.lastAutoTable?.finalY ?? 31) + 10;
      if (startY > pdf.internal.pageSize.getHeight() - 30) {
        pdf.addPage();
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.text(title, margin, 18);
        return 24;
      }

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(13);
      pdf.text(title, margin, startY);
      return startY + 3;
    };

    autoTable(pdf, {
      ...tableStyles,
      startY: section('Ventas de los últimos 6 meses'),
      head: [['Mes', 'Ingresos (BOB)', 'Pedidos']],
      body: data.monthlySales.map((row) => [
        monthLabel(row.month),
        currency(row.revenue),
        String(row.orders),
      ]),
    });

    autoTable(pdf, {
      ...tableStyles,
      startY: section('Pedidos por estado'),
      head: [['Estado', 'Cantidad']],
      body: data.ordersByStatus.map((row) => [
        statusLabels[row.status] ?? row.status,
        String(row.count),
      ]),
    });

    autoTable(pdf, {
      ...tableStyles,
      startY: section('Productos más vendidos'),
      head: [['Producto', 'Unidades', 'Ventas (BOB)']],
      body: data.topProducts.length
        ? data.topProducts.map((product) => [
            product.name,
            String(product.units),
            currency(product.revenue),
          ])
        : [['Sin ventas registradas', '-', '-']],
    });

    autoTable(pdf, {
      ...tableStyles,
      startY: section('Pedidos recientes'),
      head: [['Pedido', 'Cliente', 'Estado', 'Fecha', 'Total (BOB)']],
      body: data.recentOrders.length
        ? data.recentOrders.map((order) => [
            `#${order.id.slice(0, 8)}`,
            order.customer,
            statusLabels[order.status] ?? order.status,
            new Date(order.createdAt).toLocaleDateString('es-BO'),
            currency(order.total),
          ])
        : [['-', 'Sin pedidos registrados', '-', '-', '-']],
      columnStyles: {
        1: { cellWidth: 42 },
      },
    });

    const pageCount = pdf.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      pdf.setPage(page);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(110);
      pdf.text(
        `KLukStore · Página ${page} de ${pageCount}`,
        pageWidth - margin,
        pdf.internal.pageSize.getHeight() - 7,
        { align: 'right' },
      );
    }

    pdf.save(`reporte-negocio-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const maxMonthlyRevenue = Math.max(
    1,
    ...(data?.monthlySales.map((row) => row.revenue) ?? []),
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="business-reports-title"
        tabIndex={-1}
        data-report-dialog
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border bg-white shadow-2xl outline-none"
      >
        <header className="flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-7">
          <div>
            <h2
              id="business-reports-title"
              className="text-xl font-semibold text-slate-900 sm:text-2xl"
            >
              Reportes del negocio
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Resumen de ventas y pedidos registrados.
              {data && (
                <> Actualizado {new Date(data.generatedAt).toLocaleString('es-BO')}.</>
              )}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cerrar reportes"
            onClick={onClose}
            data-report-actions
          >
            <X />
          </Button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {isLoading ? (
            <div className="flex min-h-56 items-center justify-center gap-3 text-slate-600">
              <LoaderCircle className="animate-spin" />
              Cargando reportes...
            </div>
          ) : error ? (
            <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
              <p role="alert" className="text-red-700">
                No se pudieron cargar los reportes del negocio.
              </p>
              <Button
                type="button"
                variant="outline"
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                Reintentar
              </Button>
            </div>
          ) : data ? (
            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Ventas registradas',
                    value: currency(data.summary.revenue),
                    note: 'Pedidos no cancelados',
                  },
                  {
                    label: 'Pedidos',
                    value: String(data.summary.totalOrders),
                    note: `${data.summary.salesOrders} vigentes · ${data.summary.cancelledOrders} cancelados`,
                  },
                  {
                    label: 'Ticket promedio',
                    value: currency(data.summary.averageOrderValue),
                    note: 'Por pedido no cancelado',
                  },
                  {
                    label: 'Clientes',
                    value: String(data.summary.customers),
                    note: 'Con pedidos no cancelados',
                  },
                ].map((stat) => (
                  <article
                    key={stat.label}
                    className="rounded-lg border bg-slate-50 p-4"
                  >
                    <p className="text-sm text-slate-500">{stat.label}</p>
                    <p className="mt-1 text-xl font-semibold text-slate-900">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{stat.note}</p>
                  </article>
                ))}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <section className="rounded-lg border p-4">
                  <h3 className="font-semibold">Ventas de los últimos 6 meses</h3>
                  <div className="mt-4 space-y-3">
                    {data.monthlySales.map((month) => (
                      <div
                        key={month.month}
                        className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm"
                      >
                        <span className="capitalize text-slate-500">
                          {monthLabel(month.month)}
                        </span>
                        <div
                          className="h-3 overflow-hidden rounded-full bg-slate-100"
                          aria-label={`${monthLabel(month.month)}: ${currency(month.revenue)}`}
                        >
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{
                              width: `${(month.revenue / maxMonthlyRevenue) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-right font-medium">
                          {currency(month.revenue)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border p-4">
                  <h3 className="font-semibold">Pedidos por estado</h3>
                  <div className="mt-3 divide-y">
                    {data.ordersByStatus.map((row) => (
                      <div
                        key={row.status}
                        className="flex items-center justify-between py-2 text-sm"
                      >
                        <span>{statusLabels[row.status] ?? row.status}</span>
                        <span className="font-semibold">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <section className="rounded-lg border p-4">
                <h3 className="font-semibold">Productos más vendidos</h3>
                {!data.topProducts.length ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Todavía no hay productos vendidos.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[400px] text-left text-sm">
                      <thead className="text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Producto</th>
                          <th className="py-2 pr-3">Unidades</th>
                          <th className="py-2 text-right">Ventas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.topProducts.map((product) => (
                          <tr key={product.productId}>
                            <td className="py-2 pr-3 font-medium">{product.name}</td>
                            <td className="py-2 pr-3">{product.units}</td>
                            <td className="py-2 text-right">
                              {currency(product.revenue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="rounded-lg border p-4">
                <h3 className="font-semibold">Pedidos recientes</h3>
                {!data.recentOrders.length ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Todavía no hay pedidos registrados.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Pedido</th>
                          <th className="py-2 pr-3">Cliente</th>
                          <th className="py-2 pr-3">Estado</th>
                          <th className="py-2 pr-3">Fecha</th>
                          <th className="py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {data.recentOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="py-2 pr-3 font-mono">
                              #{order.id.slice(0, 8)}
                            </td>
                            <td className="py-2 pr-3">{order.customer}</td>
                            <td className="py-2 pr-3">
                              {statusLabels[order.status] ?? order.status}
                            </td>
                            <td className="py-2 pr-3">
                              {new Date(order.createdAt).toLocaleDateString('es-BO')}
                            </td>
                            <td className="py-2 text-right">
                              {currency(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          ) : null}
        </div>

        <footer
          className="flex flex-wrap justify-end gap-2 border-t bg-slate-50 px-5 py-4 sm:px-7"
          data-report-actions
        >
          <Button type="button" variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!data || isLoading || !!error}
            onClick={() => window.print()}
          >
            <Printer />
            Imprimir
          </Button>
          <Button
            type="button"
            disabled={!data || isLoading || !!error}
            onClick={downloadPdf}
          >
            <Download />
            Descargar PDF
          </Button>
        </footer>
      </section>

      <style>{`
        @media print {
          @page { margin: 12mm; }
          body * { visibility: hidden !important; }
          [data-report-dialog], [data-report-dialog] * {
            visibility: visible !important;
          }
          [data-report-dialog] {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: none !important;
            max-height: none !important;
            overflow: visible !important;
            border: 0 !important;
            box-shadow: none !important;
          }
          [data-report-dialog] > div {
            overflow: visible !important;
          }
          [data-report-actions] {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};
