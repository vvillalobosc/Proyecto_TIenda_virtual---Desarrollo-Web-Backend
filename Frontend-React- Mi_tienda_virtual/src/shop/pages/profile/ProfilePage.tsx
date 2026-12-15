import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { tiendaApi } from '@/api/tiendaApi';
import { useAuthStore } from '@/auth/store/auth.store';
import type { User } from '@/interfaces/user.interface';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const ProfilePage = () => {
  const queryClient = useQueryClient();
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => (await tiendaApi.get<User>('/users/me')).data,
  });
  const update = useMutation({
    mutationFn: async (input: { fullName: string; email: string }) =>
      (await tiendaApi.patch<User>('/users/me', input)).data,
    onSuccess: async (updatedUser) => {
      useAuthStore.setState({ user: updatedUser });
      await queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast.success('Perfil actualizado');
    },
    onError: () => toast.error('No se pudo actualizar el perfil'),
  });
  const [values, setValues] = useState<{ fullName?: string; email?: string }>({});

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    const formData = new FormData(event.currentTarget);
    update.mutate({
      fullName: String(formData.get('fullName')),
      email: String(formData.get('email')),
    });
  };

  if (isLoading) return <p className="p-8 text-center">Cargando perfil...</p>;
  if (error || !user) return <p role="alert" className="p-8 text-center text-red-600">No se pudo cargar tu perfil.</p>;
  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">Mi perfil</h1>
      <form className="space-y-5 rounded-lg border bg-white p-6" onSubmit={submit}>
        <label className="block space-y-2">
          <span className="font-medium">Nombre completo</span>
          <Input
            name="fullName"
            minLength={2}
            maxLength={100}
            required
            value={values.fullName ?? user.fullName}
            onChange={(event) => setValues({ ...values, fullName: event.target.value })}
          />
        </label>
        <label className="block space-y-2">
          <span className="font-medium">Correo</span>
          <Input
            name="email"
            type="email"
            maxLength={254}
            required
            value={values.email ?? user.email}
            onChange={(event) => setValues({ ...values, email: event.target.value })}
          />
        </label>
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </form>
    </main>
  );
};
