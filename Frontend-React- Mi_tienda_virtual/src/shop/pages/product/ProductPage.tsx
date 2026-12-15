import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { tiendaApi } from '@/api/tiendaApi';
import { Button } from '@/components/ui/button';
import type { Product } from '@/interfaces/product.interface';
import { addCartItemAction } from '@/shop/actions/cart-orders.actions';

export const ProductPage = () => {
  const { idSlug } = useParams();
  const queryClient = useQueryClient();
  const [size, setSize] = useState('');
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', idSlug],
    queryFn: async () => {
      const { data } = await tiendaApi.get<Product>(`/products/${idSlug}`);
      return {
        ...data,
        images: data.images.map((image) =>
          `${import.meta.env.VITE_API_URL}/files/product/${image}`,
        ),
      };
    },
    enabled: Boolean(idSlug),
  });
  const addToCart = useMutation({
    mutationFn: () =>
      addCartItemAction({
        productId: product!.id,
        quantity: 1,
        ...(size ? { size } : {}),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Producto agregado al carrito');
    },
    onError: () => toast.error('Inicia sesión o verifica el stock disponible'),
  });

  if (isLoading) return <p className="p-8 text-center">Cargando producto...</p>;
  if (error || !product) {
    return <p className="p-8 text-center text-red-600">No se pudo encontrar este producto.</p>;
  }

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2">
      <div className="overflow-hidden rounded-lg bg-gray-100">
        {product.images[0] ? (
          <img src={product.images[0]} alt={product.title} className="h-full max-h-[650px] w-full object-cover" />
        ) : <div className="grid min-h-96 place-items-center text-gray-500">Sin imagen</div>}
      </div>
      <section className="py-4">
        <p className="text-sm uppercase tracking-wide text-gray-500">{product.gender}</p>
        <h1 className="mt-2 text-3xl font-semibold">{product.title}</h1>
        <p className="mt-4 text-2xl font-medium">Bs {product.price.toFixed(2)}</p>
        <p className="mt-6 whitespace-pre-line text-gray-700">{product.description}</p>
        {product.sizes.length > 0 && (
          <fieldset className="mt-8">
            <legend className="mb-3 font-medium">Talla</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={size === option}
                  onClick={() => setSize(option)}
                  className={`rounded border px-4 py-2 ${size === option ? 'border-black bg-black text-white' : 'hover:border-black'}`}
                >{option}</button>
              ))}
            </div>
          </fieldset>
        )}
        <p className="mt-6 text-sm text-gray-600">
          {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
        </p>
        <Button
          className="mt-5 w-full md:w-auto"
          disabled={product.stock < 1 || (product.sizes.length > 0 && !size) || addToCart.isPending}
          onClick={() => addToCart.mutate()}
        >
          {product.stock < 1 ? 'Agotado' : addToCart.isPending ? 'Agregando...' : 'Agregar al carrito'}
        </Button>
        <div className="mt-4"><Link className="text-sm underline" to="/">Volver al catálogo</Link></div>
      </section>
    </main>
  );
};
