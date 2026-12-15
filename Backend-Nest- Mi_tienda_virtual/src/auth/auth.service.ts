import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';

import axios from 'axios';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import {
  CreateUserDto,
  ForgotPasswordDto,
  LoginUserDto,
  ResetPasswordDto,
} from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { MailService } from './mail.service';
import { AccessLogsService } from '../access-logs/access-logs.service';

interface TurnstileVerificationResponse {
  success: boolean;
  'error-codes'?: string[];
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,

    private readonly configService: ConfigService,

    private readonly mailService: MailService,

    private readonly accessLogsService: AccessLogsService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const { password, ...userData } = createUserDto;

      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10),
      });

      await this.userRepository.save(user);
      delete user.password;

      return {
        user: user,
        token: this.getJwtToken({ id: user.id }),
      };
      // TODO: Retornar el JWT de acceso
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async login(
    loginUserDto: LoginUserDto,
    requestMetadata: { ipAddress: string | null; userAgent?: string },
  ) {
    const { password, email, turnstileToken } = loginUserDto;
    if (turnstileToken || process.env.NODE_ENV === 'production') {
      await this.verifyTurnstileToken(turnstileToken ?? '');
    }

    const user = await this.userRepository.findOne({
      where: { email },
      select: {
        email: true,
        password: true,
        id: true,
        fullName: true,
        isActive: true,
        roles: true,
        failedLoginAttempts: true,
        loginLockedUntil: true,
      },
    });

    if (!user) throw new UnauthorizedException('Credentials are not valid');
    if (!user.isActive) {
      throw new UnauthorizedException('This account is inactive');
    }

    const now = new Date();
    if (user.loginLockedUntil && user.loginLockedUntil > now) {
      throw new HttpException(
        'Account temporarily locked; try again later',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (user.loginLockedUntil && user.loginLockedUntil <= now) {
      user.failedLoginAttempts = 0;
      user.loginLockedUntil = null;
    }

    if (!bcrypt.compareSync(password, user.password)) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 3) {
        user.loginLockedUntil = new Date(now.getTime() + 15 * 60 * 1000);
      }
      await this.userRepository.save(user);
      if (user.loginLockedUntil) {
        throw new HttpException(
          'Account temporarily locked for 15 minutes',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new UnauthorizedException('Credentials are not valid');
    }

    user.failedLoginAttempts = 0;
    user.loginLockedUntil = null;
    await this.userRepository.save(user);
    await this.accessLogsService.record(
      user,
      'ingreso',
      requestMetadata.ipAddress,
      requestMetadata.userAgent,
    );

    delete user.password;
    delete (user as Partial<User>).failedLoginAttempts;
    delete (user as Partial<User>).loginLockedUntil;

    return {
      user: user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  async logout(
    user: User,
    requestMetadata: { ipAddress: string | null; userAgent?: string },
  ): Promise<{ message: string }> {
    await this.accessLogsService.record(
      user,
      'salida',
      requestMetadata.ipAddress,
      requestMetadata.userAgent,
    );

    return { message: 'Sesión cerrada correctamente.' };
  }

  async requestPasswordReset(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    await this.verifyTurnstileToken(forgotPasswordDto.turnstileToken);
    this.mailService.assertConfigured();

    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    if (!frontendUrl) {
      throw new ServiceUnavailableException(
        'La dirección del frontend no está configurada.',
      );
    }

    let resetUrl: URL;
    try {
      resetUrl = new URL('/auth/reset-password', frontendUrl);
    } catch {
      throw new ServiceUnavailableException(
        'La dirección del frontend no está configurada correctamente.',
      );
    }

    const message =
      'Si existe una cuenta con ese correo, recibirás instrucciones para recuperar tu contraseña.';
    const email = forgotPasswordDto.email.trim().toLowerCase();
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      return { message };
    }

    const resetToken = randomBytes(32).toString('hex');
    user.passwordResetTokenHash = createHash('sha256')
      .update(resetToken)
      .digest('hex');
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await this.userRepository.save(user);

    resetUrl.searchParams.set('token', resetToken);
    try {
      await this.mailService.sendPasswordResetEmail(
        user.email,
        resetUrl.toString(),
      );
    } catch (error) {
      user.passwordResetTokenHash = null;
      user.passwordResetExpiresAt = null;
      await this.userRepository.save(user);
      throw error;
    }

    return { message };
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    const tokenHash = createHash('sha256')
      .update(resetPasswordDto.token)
      .digest('hex');
    const user = await this.userRepository.findOne({
      where: { passwordResetTokenHash: tokenHash },
      select: {
        id: true,
        email: true,
        passwordResetTokenHash: true,
        passwordResetExpiresAt: true,
        failedLoginAttempts: true,
        loginLockedUntil: true,
      },
    });

    if (
      !user ||
      !user.passwordResetExpiresAt ||
      user.passwordResetExpiresAt.getTime() <= Date.now()
    ) {
      throw new BadRequestException(
        'El enlace de recuperación no es válido o ya venció.',
      );
    }

    user.password = await bcrypt.hash(resetPasswordDto.password, 10);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    user.failedLoginAttempts = 0;
    user.loginLockedUntil = null;
    await this.userRepository.save(user);

    return { message: 'Tu contraseña se actualizó correctamente.' };
  }

  async checkAuthStatus(user: User) {
    return {
      user: user,
      token: this.getJwtToken({ id: user.id }),
    };
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  private async verifyTurnstileToken(token: string): Promise<void> {
    const secret = this.configService.get<string>('TURNSTILE_SECRET_KEY');
    if (!secret) {
      throw new InternalServerErrorException(
        'La clave secreta de Turnstile no está configurada.',
      );
    }

    let verification: TurnstileVerificationResponse;
    try {
      const { data } = await axios.post<TurnstileVerificationResponse>(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        new URLSearchParams({ secret, response: token }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          timeout: 5000,
        },
      );
      verification = data;
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo verificar Turnstile. Inténtalo nuevamente.',
      );
    }

    if (
      verification['error-codes']?.some((code) =>
        ['invalid-input-secret', 'sitekey-secret-mismatch'].includes(code),
      )
    ) {
      throw new InternalServerErrorException(
        'La configuración de Turnstile no es válida.',
      );
    }

    if (!verification.success) {
      throw new UnauthorizedException(
        'La verificación de Turnstile es inválida o ha expirado.',
      );
    }
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23505') throw new BadRequestException(error.detail);

    console.log(error);

    throw new InternalServerErrorException('Please check server logs');
  }
}
