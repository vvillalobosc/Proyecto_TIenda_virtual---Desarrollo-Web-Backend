import { tiendaApi } from '@/api/tiendaApi';

export const deleteProductAction = async (id: string): Promise<void> => {
  await tiendaApi.delete(`/products/${id}`);
};
