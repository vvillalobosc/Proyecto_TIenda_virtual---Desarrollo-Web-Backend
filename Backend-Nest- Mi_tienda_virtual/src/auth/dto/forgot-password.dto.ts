import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'cliente@correo.com' })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Token de Cloudflare Turnstile generado en el cliente',
    maxLength: 2048,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(2048)
  turnstileToken: string;
}
