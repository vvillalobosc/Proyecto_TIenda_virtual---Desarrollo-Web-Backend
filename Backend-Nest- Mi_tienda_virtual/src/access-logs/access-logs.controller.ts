import { Controller, Get } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../auth/decorators';
import { ValidRoles } from '../auth/interfaces';
import { AccessLogsService } from './access-logs.service';
import { AccessLogResponseDto } from './access-log-response.dto';

@ApiTags('Historial de accesos')
@Controller('access-logs')
export class AccessLogsController {
  constructor(private readonly accessLogsService: AccessLogsService) {}

  @Get()
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Consultar los 200 eventos de acceso más recientes (administrador)',
    description: 'Incluye ingreso/salida, usuario, IP, navegador y fecha/hora UTC.',
  })
  @ApiResponse({ status: 200, description: 'Historial de accesos', type: AccessLogResponseDto, isArray: true })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  findRecent() {
    return this.accessLogsService.findRecent();
  }
}
