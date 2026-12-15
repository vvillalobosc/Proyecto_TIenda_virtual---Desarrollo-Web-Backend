import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomLogo } from '@/components/custom/CustomLogo';
import { resetPasswordAction } from '@/auth/actions/reset-password.action';

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== confirmation) {
      toast.error('Las contraseñas no coinciden.');
      return;
    }

    setIsPosting(true);
    try {
      const { message } = await resetPasswordAction(token, password);
      toast.success(message);
      navigate('/auth/login');
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(
        Array.isArray(message)
          ? message.join(', ')
          : message ?? 'No se pudo cambiar la contraseña.',
      );
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="p-6 md:p-8">
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="flex flex-col items-center gap-2 text-center">
            <CustomLogo />
            <h1 className="text-xl font-semibold">Crea una nueva contraseña</h1>
            <p className="text-sm text-muted-foreground">
              Usa al menos 6 caracteres, con mayúscula, minúscula y número o
              símbolo.
            </p>
          </div>
          {!token ? (
            <p className="text-center text-sm text-destructive">
              El enlace no es válido. Solicita uno nuevo desde la página de
              recuperación.
            </p>
          ) : (
            <>
              <div className="grid gap-2">
                <Label htmlFor="password">Nueva contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={50}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmation">Repite la contraseña</Label>
                <Input
                  id="confirmation"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={50}
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isPosting}>
                {isPosting ? 'Guardando...' : 'Cambiar contraseña'}
              </Button>
            </>
          )}
          <p className="text-center text-sm">
            <Link to="/auth/forgot-password" className="underline">
              Solicitar otro enlace
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
};
