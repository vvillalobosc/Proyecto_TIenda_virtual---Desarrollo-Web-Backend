import { tiendaApi } from '@/api/tiendaApi';

export const requestPasswordResetAction = async (
  email: string,
  turnstileToken: string,
): Promise<{ message: string }> => {
  const { data } = await tiendaApi.post<{ message: string }>(
    '/auth/forgot-password',
    { email, turnstileToken },
  );

  return data;
};
