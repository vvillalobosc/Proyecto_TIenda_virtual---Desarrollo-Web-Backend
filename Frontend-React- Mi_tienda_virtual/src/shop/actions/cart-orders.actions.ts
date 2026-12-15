import { tiendaApi } from '@/api/tiendaApi';

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  image: string | null;
  quantity: number;
  size: string | null;
  stock: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export type OrderStatus =
  | 'pending'
  | 'processed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  unitPrice: number;
  quantity: number;
  size: string | null;
}

export interface Order {
  id: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  user?: { fullName: string; email: string };
  items: OrderItem[];
}

export const getCartAction = async () =>
  (await tiendaApi.get<Cart>('/cart')).data;

export const addCartItemAction = async (input: {
  productId: string;
  quantity: number;
  size?: string;
}) => (await tiendaApi.post<Cart>('/cart/items', input)).data;

export const updateCartItemAction = async (input: {
  id: string;
  quantity: number;
}) =>
  (
    await tiendaApi.patch<Cart>(`/cart/items/${input.id}`, {
      quantity: input.quantity,
    })
  ).data;

export const removeCartItemAction = async (id: string) =>
  (await tiendaApi.delete<Cart>(`/cart/items/${id}`)).data;

export const checkoutAction = async () =>
  (await tiendaApi.post<Order>('/orders/checkout')).data;

export const getMyOrdersAction = async () =>
  (await tiendaApi.get<Order[]>('/orders/mine')).data;

export const getAllOrdersAction = async () =>
  (await tiendaApi.get<Order[]>('/orders')).data;

export const updateOrderStatusAction = async (
  id: string,
  status: OrderStatus,
) => (await tiendaApi.patch<Order>(`/orders/${id}/status`, { status })).data;
