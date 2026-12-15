import { tiendaApi } from '@/api/tiendaApi';
import type { User } from '@/interfaces/user.interface';

export const getUsersAction = async () =>
  (await tiendaApi.get<User[]>('/users')).data;

export const updateUserAction = async (
  id: string,
  changes: Partial<Pick<User, 'roles' | 'isActive'>>,
) => (await tiendaApi.patch<User>(`/users/${id}`, changes)).data;

export const deactivateUserAction = async (id: string) =>
  (await tiendaApi.delete<User>(`/users/${id}`)).data;
