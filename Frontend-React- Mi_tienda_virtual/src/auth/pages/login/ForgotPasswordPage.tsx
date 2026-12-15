import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { Turnstile } from '@marsidev/react-turnstile';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomLogo } from '@/components/custom/CustomLogo';
import { requestPasswordResetAction } from '@/auth/actions/request-password-reset.action';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [widgetKey, setWidgetKey] = useState(0);
  const [isPosting, setIsPosting] = useState(false);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!turnstileToken) {
      toast.error('Completa la verificación de seguridad.');
      return;
    }

    setIsPosting(true);
    try {
      const { message } = await requestPasswordResetAction(
        email,
        turnstileToken,
      );
      toast.success(message);
    } catch (error) {
      const message = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(
        Array.isArray(message)
          ? message.join(', ')
          : message ?? 'No se pudo procesar la solicitud.',
      );
    } finally {
      setTurnstileToken('');
      setWidgetKey((key) => key + 1);
      setIsPosting(false);
    }
  };

  return (
    <Card className="overflow-hidden p-0">
      <CardContent className="p-6 md:p-8">
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="flex flex-col items-center gap-2 text-center">
            <CustomLogo />
            <h1 className="text-xl font-semibold">Recupera tu contraseña</h1>
            <p className="text-sm text-muted-foreground">
              Ingresa tu correo y te enviaremos un enlace para crear una nueva
              contraseña.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="flex justify-center">
            {turnstileSiteKey ? (
              <Turnstile
                key={widgetKey}
                siteKey={turnstileSiteKey}
                onSuccess={setTurnstileToken}
                onExpire={() => setTurnstileToken('')}
                onError={(errorCode) => {
                  setTurnstileToken('');
                  toast.error(
                    String(errorCode) === '110200'
                      ? 'Este dominio no está autorizado en Turnstile. Agrega localhost en Hostname Management de Cloudflare.'
                      : 'No se pudo cargar Turnstile. Revisa la conexión y la clave del sitio.',
                  );
                }}
                options={{ language: 'es', theme: 'auto' }}
              />
            ) : (
              <p className="text-sm text-destructive">
                Falta configurar VITE_TURNSTILE_SITE_KEY.
              </p>
            )}
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={isPosting || !turnstileSiteKey || !turnstileToken}
          >
            {isPosting ? 'Enviando...' : 'Enviar enlace de recuperación'}
          </Button>
          <p className="text-center text-sm">
            <Link to="/auth/login" className="underline">
              Volver a iniciar sesión
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
};
