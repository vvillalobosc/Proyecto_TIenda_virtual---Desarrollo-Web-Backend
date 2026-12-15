import { useQuery } from '@tanstack/react-query';
import { Archive, Boxes, PackageSearch, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router';
import { AdminTitle } from '@/admin/components/AdminTitle';
import Chart from '@/admin/components/Chart';
import StatCard from '@/admin/components/StatCard';
import { getProductStatsAction } from '@/admin/actions/get-product-stats.action';

const genderLabels: Record<string, string> = {
  men: 'Hombres',
  women: 'Mujeres',
  kid: 'Niños',
  unisex: 'Unisex',
};

export const DashboardPage = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['admin', 'product-stats'],
    queryFn: getProductStatsAction,
  });
  const stats = [
    {
      title: 'Productos activos',
      value: isLoading ? '…' : String(data?.totalProducts ?? 0),
      change: 'En el catálogo',
      changeType: 'neutral' as const,
      icon: Archive,
      color: 'bg-blue-500',
    },
    {
      title: 'Unidades disponibles',
      value: isLoading ? '…' : String(data?.stockUnits ?? 0),
      change: 'Stock total',
      changeType: 'neutral' as const,
      icon: Boxes,
      color: 'bg-green-500',
    },
    {
      title: 'Productos con poco stock',
      value: isLoading ? '…' : String(data?.lowStockProducts ?? 0),
      change: 'Cinco unidades o menos',
      changeType: 'negative' as const,
      icon: TriangleAlert,
      color: 'bg-orange-500',
    },
    {
      title: 'Categorías',
      value: isLoading ? '…' : String(data?.byGender.length ?? 0),
      change: 'Por género',
      changeType: 'neutral' as const,
      icon: PackageSearch,
      color: 'bg-purple-500',
    },
  ];

  const productCounts = (data?.byGender ?? []).map((row) => ({
    label: genderLabels[row.gender] ?? row.gender,
    value: row.productCount,
  }));
  const stockCounts = (data?.byGender ?? []).map((row) => ({
    label: genderLabels[row.gender] ?? row.gender,
    value: row.stockUnits,
  }));

  return (
    <>
      <AdminTitle
        title="Panel administrativo"
        subtitle="Resumen actualizado del inventario de la tienda."
      />
      {error && (
        <p role="alert" className="mb-6 text-sm text-red-600">
          No se pudieron cargar las estadísticas del inventario.
        </p>
      )}
      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => <StatCard key={stat.title} {...stat} />)}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Chart title="Productos activos por género" data={productCounts} />
        <Chart title="Unidades en stock por género" data={stockCounts} />
      </div>
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Acciones</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="rounded bg-blue-600 px-4 py-2 text-white" to="/admin/products">
            Administrar productos
          </Link>
          <Link className="rounded border px-4 py-2" to="/admin/orders">
            Revisar pedidos
          </Link>
        </div>
      </div>
    </>
  );
};
