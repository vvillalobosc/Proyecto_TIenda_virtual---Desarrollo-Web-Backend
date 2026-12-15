import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuthUserResponseDto } from '../auth/dto/auth-response.dto';

export class AccessLogResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'cliente@correo.com' })
  userEmail: string;

  @ApiPropertyOptional({ example: '192.0.2.10', nullable: true })
  ipAddress: string | null;

  @ApiProperty({ enum: ['ingreso', 'salida'], example: 'ingreso' })
  event: 'ingreso' | 'salida';

  @ApiProperty({ example: 'Chrome 120.0.0.0' })
  browser: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiPropertyOptional({ type: () => AuthUserResponseDto, nullable: true })
  user: AuthUserResponseDto | null;

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  userId: string | null;
}
