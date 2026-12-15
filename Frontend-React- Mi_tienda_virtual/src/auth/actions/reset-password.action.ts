import { tiendaApi } from '@/api/tiendaApi';

export const resetPasswordAction = async (
  token: string,
  password: string,
): Promise<{ message: string }> => {
  const { data } = await tiendaApi.post<{ message: string }>(
    '/auth/reset-password',
    { token, password },
  );

  return data;
};
