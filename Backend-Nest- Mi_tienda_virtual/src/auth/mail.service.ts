import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface SmtpConfiguration {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly configService: ConfigService) {}

  assertConfigured(): void {
    this.getSmtpConfiguration();
  }

  async sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
    const config = this.getSmtpConfiguration();
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.password,
      },
      requireTLS: !config.secure,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });

    try {
      const safeResetUrl = resetUrl.replace(/&/g, '&amp;');
      await transporter.sendMail({
        from: config.from,
        to,
        subject: 'Recuperación de contraseña - KLukStore',
        text: [
          'Recibimos una solicitud para cambiar la contraseña de tu cuenta.',
          `Abre este enlace para elegir una nueva contraseña: ${resetUrl}`,
          'El enlace vence en 60 minutos y solo se puede usar una vez.',
          'Si no solicitaste este cambio, puedes ignorar este mensaje.',
        ].join('\n\n'),
        html: [
          '<p>Recibimos una solicitud para cambiar la contraseña de tu cuenta.</p>',
          `<p><a href="${safeResetUrl}">Crear una nueva contraseña</a></p>`,
          '<p>El enlace vence en 60 minutos y solo se puede usar una vez.</p>',
          '<p>Si no solicitaste este cambio, puedes ignorar este mensaje.</p>',
        ].join(''),
      });
    } catch (error) {
      const errorCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? String(error.code)
          : 'unknown';
      this.logger.error(`Password reset email delivery failed (${errorCode}).`);
      throw new ServiceUnavailableException(
        'No se pudo enviar el correo de recuperación. Inténtalo más tarde.',
      );
    } finally {
      transporter.close();
    }
  }

  private getSmtpConfiguration(): SmtpConfiguration {
    const host = this.configService.get<string>('SMTP_HOST')?.trim();
    const portValue = this.configService.get<string>('SMTP_PORT');
    const user = this.configService.get<string>('SMTP_USER')?.trim();
    const password = this.configService.get<string>('SMTP_PASS');
    const from = this.configService.get<string>('SMTP_FROM')?.trim();
    const secureValue = this.configService.get<string>('SMTP_SECURE');
    const port = Number(portValue);

    if (
      !host ||
      !Number.isInteger(port) ||
      port < 1 ||
      port > 65_535 ||
      !user ||
      !password ||
      !from
    ) {
      throw new ServiceUnavailableException(
        'El servicio de correo no está configurado correctamente.',
      );
    }

    return {
      host,
      port,
      secure:
        secureValue === undefined
          ? port === 465
          : secureValue.trim().toLowerCase() === 'true',
      user,
      password,
      from,
    };
  }
}
