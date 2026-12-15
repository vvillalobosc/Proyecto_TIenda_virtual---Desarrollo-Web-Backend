import { ApiProperty } from '@nestjs/swagger';

export class AuthUserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'cliente@correo.com' })
  email: string;

  @ApiProperty({ example: 'Ana Pérez' })
  fullName: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: [String], example: ['user'] })
  roles: string[];
}

export class AuthResponseDto {
  @ApiProperty({ type: AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({ description: 'JWT Bearer para autenticar solicitudes posteriores' })
  token: string;
}

export class MessageResponseDto {
  @ApiProperty({ example: 'Operación completada correctamente.' })
  message: string;
}
