import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomLogo } from '@/components/custom/CustomLogo';
import { registerAction } from '@/auth/actions/register.action';
import { useAuthStore } from '@/auth/store/auth.store';

const strengthFor = (password: string) => {
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  if (!password) return null;
  if (checks <= 2) return { label: 'Débil', color: 'text-red-600' };
  if (checks <= 4) return { label: 'Intermedia', color: 'text-amber-600' };
  return { label: 'Fuerte', color: 'text-green-700' };
};

export const RegisterPage = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const strength = strengthFor(password);

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setIsPosting(true);
    try {
      const { token } = await registerAction({
        fullName: String(formData.get('fullName')),
        email: String(formData.get('email')),
        password,
      });
      localStorage.setItem('token', token);
      await useAuthStore.getState().checkAuthStatus();
      toast.success('Cuenta creada correctamente');
      navigate('/');
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(Array.isArray(message) ? message.join(', ') : message ?? 'No se pudo crear la cuenta');
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleRegister}>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <CustomLogo />
                <p className="text-muted-foreground">Crea una nueva cuenta</p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="fullName">Nombre completo</Label>
                <Input id="fullName" name="fullName" type="text" minLength={2} maxLength={100} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Correo</Label>
                <Input id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={50}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                {strength && (
                  <p className={`text-sm ${strength.color}`}>
                    Fortaleza: <strong>{strength.label}</strong>. Usa mayúsculas, minúsculas, números y símbolos.
                  </p>
                )}
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isPosting || strength?.label === 'Débil'}
              >
                {isPosting ? 'Creando cuenta...' : 'Crear cuenta'}
              </Button>
              <div className="text-center text-sm">
                ¿Ya tienes cuenta? <Link to="/auth/login" className="underline">Ingresa ahora</Link>
              </div>
            </div>
          </form>
          <div className="relative hidden bg-muted md:block">
            <img src="/placeholder.svg" alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
