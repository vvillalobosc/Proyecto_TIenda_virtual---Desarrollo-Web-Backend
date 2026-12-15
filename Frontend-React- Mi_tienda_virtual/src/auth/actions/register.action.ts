import { tiendaApi } from '@/api/tiendaApi';
import type { AuthResponse } from '../interfaces/auth.response';

export const registerAction = async (input: {
  fullName: string;
  email: string;
  password: string;
}) => (await tiendaApi.post<AuthResponse>('/auth/register', input)).data;
