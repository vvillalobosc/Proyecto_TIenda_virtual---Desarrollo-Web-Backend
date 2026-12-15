import { tiendaApi } from '@/api/tiendaApi';

export const logoutAction = async (): Promise<void> => {
  await tiendaApi.post('/auth/logout');
};
