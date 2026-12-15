import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  deactivateUserAction,
  getUsersAction,
  updateUserAction,
} from '@/admin/actions/users.actions';
import { useAuthStore } from '@/auth/store/auth.store';

export const AdminUsersPage = () => {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const { data: users, isLoading, error } = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: getUsersAction,
  });
  const update = useMutation({
    mutationFn: ({ id, changes }: {
      id: string;
      changes: { roles?: string[]; isActive?: boolean };
    }) => updateUserAction(id, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'users'] }),
    onError: () => toast.error('No se pudo actualizar el usuario'),
  });
  const deactivate = useMutation({
    mutationFn: deactivateUserAction,
    onSuccess: () => {
      toast.success('Usuario desactivado');
      return queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: () => toast.error('No se pudo desactivar el usuario'),
  });

  if (isLoading) return <p>Cargando usuarios...</p>;
  if (error) return <p role="alert" className="text-red-600">No se pudieron cargar los usuarios.</p>;
  return (
    <section>
      <h1 className="mb-6 text-2xl font-semibold">Gestión de usuarios</h1>
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3">Nombre</th>
              <th className="p-3">Correo</th>
              <th className="p-3">Rol</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((user) => {
              const isAdmin = user.roles.includes('admin');
              return (
                <tr key={user.id} className="border-t">
                  <td className="p-3">{user.fullName}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.roles.join(', ')}</td>
                  <td className="p-3">{user.isActive ? 'Activo' : 'Desactivado'}</td>
                  <td className="flex flex-wrap gap-2 p-3">
                    <button
                      type="button"
                      className="rounded border px-3 py-1 disabled:opacity-50"
                      disabled={update.isPending || !user.isActive || user.id === currentUser?.id}
                      onClick={() => update.mutate({
                        id: user.id,
                        changes: { roles: isAdmin ? ['user'] : ['admin'] },
                      })}
                    >{isAdmin ? 'Hacer cliente' : 'Hacer administrador'}</button>
                    {user.isActive ? (
                      <button
                        type="button"
                        className="rounded border border-red-300 px-3 py-1 text-red-700 disabled:opacity-50"
                        disabled={user.id === currentUser?.id || deactivate.isPending}
                        onClick={() => deactivate.mutate(user.id)}
                      >Desactivar</button>
                    ) : (
                      <button
                        type="button"
                        className="rounded border px-3 py-1 disabled:opacity-50"
                        disabled={update.isPending}
                        onClick={() => update.mutate({
                          id: user.id,
                          changes: { isActive: true },
                        })}
                      >Reactivar</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
