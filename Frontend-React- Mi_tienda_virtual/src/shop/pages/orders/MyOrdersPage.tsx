import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { getMyOrdersAction } from '@/shop/actions/cart-orders.actions';

const statusNames = {
  pending: 'Pendiente',
  processed: 'Procesado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};
const money = (amount: number) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(amount);

export const MyOrdersPage = () => {
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['orders', 'mine'],
    queryFn: getMyOrdersAction,
  });
  if (isLoading) return <p className="p-8 text-center">Cargando pedidos...</p>;
  if (error) return <p className="p-8 text-center text-red-600">No se pudieron cargar tus pedidos.</p>;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-semibold">Mis pedidos</h1>
      {!orders?.length ? (
        <div className="rounded-lg border p-8 text-center">
          <p>Aún no tienes pedidos.</p>
          <Link className="mt-4 inline-block underline" to="/">Ir al catálogo</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <section key={order.id} className="rounded-lg border bg-white p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <h2 className="font-semibold">Pedido #{order.id.slice(0, 8)}</h2>
                  <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString('es-BO')}</p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{statusNames[order.status]}</span>
                  <p className="mt-2 font-semibold">{money(order.total)}</p>
                </div>
              </div>
              <ul className="mt-4 space-y-1 text-sm text-gray-700">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.productTitle}{item.size ? ` (${item.size})` : ''}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
};
