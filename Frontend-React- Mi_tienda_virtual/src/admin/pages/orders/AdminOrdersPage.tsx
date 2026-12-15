import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getAllOrdersAction,
  updateOrderStatusAction,
  type OrderStatus,
} from '@/shop/actions/cart-orders.actions';

const labels: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  processed: 'Procesado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};
const allowedNextStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processed', 'cancelled'],
  processed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};
const money = (amount: number) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(amount);

export const AdminOrdersPage = () => {
  const queryClient = useQueryClient();
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders', 'all'],
    queryFn: getAllOrdersAction,
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatusAction(id, status),
    onSuccess: () => {
      toast.success('Estado del pedido actualizado');
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders', 'all'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'product-stats'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
    },
    onError: () => toast.error('No se pudo actualizar el estado del pedido'),
  });

  if (isLoading) return <p>Cargando pedidos...</p>;
  if (error) return <p className="text-red-600">No se pudieron cargar los pedidos.</p>;
  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">Gestión de pedidos</h1>
      {!orders?.length ? <p>No hay pedidos registrados.</p> : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-lg border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">Pedido #{order.id.slice(0, 8)}</h2>
                  <p className="text-sm text-gray-600">{order.user?.fullName} · {order.user?.email}</p>
                  <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString('es-BO')}</p>
                </div>
                <div className="text-right">
                  <strong>{money(order.total)}</strong>
                  <select
                    className="mt-2 block rounded border p-2"
                    value={order.status}
                    disabled={allowedNextStatuses[order.status].length === 0 || updateStatus.isPending}
                    onChange={(event) => updateStatus.mutate({
                      id: order.id,
                      status: event.target.value as OrderStatus,
                    })}
                    aria-label={`Estado del pedido ${order.id}`}
                  >
                    {[order.status, ...allowedNextStatuses[order.status]].map((status) => (
                      <option key={status} value={status}>{labels[status]}</option>
                    ))}
                  </select>
                </div>
              </div>
              <ul className="mt-4 space-y-1 text-sm">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.productTitle}{item.size ? ` (${item.size})` : ''}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
