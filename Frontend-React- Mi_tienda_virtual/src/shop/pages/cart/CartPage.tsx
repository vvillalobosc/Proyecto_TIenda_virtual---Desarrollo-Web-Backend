import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  checkoutAction,
  getCartAction,
  removeCartItemAction,
  updateCartItemAction,
} from '@/shop/actions/cart-orders.actions';

const money = (amount: number) =>
  new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB' }).format(
    amount,
  );

export const CartPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: cart, isLoading, error } = useQuery({
    queryKey: ['cart'],
    queryFn: getCartAction,
  });
  const refreshCart = () => queryClient.invalidateQueries({ queryKey: ['cart'] });
  const updateItem = useMutation({
    mutationFn: updateCartItemAction,
    onSuccess: refreshCart,
    onError: () => toast.error('No se pudo actualizar la cantidad'),
  });
  const removeItem = useMutation({
    mutationFn: removeCartItemAction,
    onSuccess: refreshCart,
    onError: () => toast.error('No se pudo quitar el producto'),
  });
  const checkout = useMutation({
    mutationFn: checkoutAction,
    onSuccess: async (order) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
        queryClient.invalidateQueries({ queryKey: ['orders'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
      toast.success('Pedido confirmado');
      navigate('/orders', { state: { orderId: order.id } });
    },
    onError: (cause) => {
      if (axios.isAxiosError(cause)) {
        toast.error(cause.response?.data?.message ?? 'No se pudo confirmar el pedido');
      } else {
        toast.error('No se pudo confirmar el pedido');
      }
    },
  });

  if (isLoading) return <p className="p-8 text-center">Cargando carrito...</p>;
  if (error) return <p className="p-8 text-center text-red-600">No se pudo cargar el carrito.</p>;
  if (!cart?.items.length) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-semibold">Tu carrito está vacío</h1>
        <p className="mt-3 text-gray-600">Explora el catálogo y encuentra algo para ti.</p>
        <Button className="mt-6" asChild><Link to="/">Ver productos</Link></Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-semibold">Carrito de compras</h1>
      <div className="divide-y rounded-lg border bg-white">
        {cart.items.map((item) => (
          <article key={item.id} className="flex flex-wrap items-center gap-4 p-4">
            {item.image && (
              <img
                src={`${import.meta.env.VITE_API_URL}/files/product/${item.image}`}
                alt={item.title}
                className="h-20 w-20 rounded object-cover"
              />
            )}
            <div className="min-w-40 flex-1">
              <h2 className="font-medium">{item.title}</h2>
              {item.size && <p className="text-sm text-gray-600">Talla: {item.size}</p>}
              <p className="text-sm">{money(item.price)} c/u</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-label={`Disminuir cantidad de ${item.title}`}
                disabled={item.quantity <= 1 || updateItem.isPending}
                onClick={() => updateItem.mutate({ id: item.id, quantity: item.quantity - 1 })}
              >-</Button>
              <span className="w-8 text-center">{item.quantity}</span>
              <Button
                variant="outline"
                size="sm"
                aria-label={`Aumentar cantidad de ${item.title}`}
                disabled={item.quantity >= item.stock || updateItem.isPending}
                onClick={() => updateItem.mutate({ id: item.id, quantity: item.quantity + 1 })}
              >+</Button>
            </div>
            <strong className="w-28 text-right">{money(item.subtotal)}</strong>
            <Button
              variant="ghost"
              size="sm"
              disabled={removeItem.isPending}
              onClick={() => removeItem.mutate(item.id)}
            >Quitar</Button>
          </article>
        ))}
      </div>
      <div className="ml-auto mt-6 max-w-sm space-y-4">
        <div className="flex justify-between text-xl font-semibold">
          <span>Total</span><span>{money(cart.total)}</span>
        </div>
        <Button className="w-full" disabled={checkout.isPending} onClick={() => checkout.mutate()}>
          {checkout.isPending ? 'Procesando...' : 'Confirmar pedido'}
        </Button>
      </div>
    </main>
  );
};
