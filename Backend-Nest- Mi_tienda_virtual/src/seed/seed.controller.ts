import { Controller, ForbiddenException, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { SeedService } from './seed.service';

@ApiTags('Datos de prueba')
@Controller('seed')
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Get()
  // @Auth( ValidRoles.admin )
  @ApiOperation({
    summary: 'Ejecutar seed (operación destructiva)',
    description:
      'Endpoint de desarrollo, bloqueado cuando NODE_ENV=production o STAGE=prod. Elimina y vuelve a crear productos y usuarios, e invalida cuentas y tokens existentes.',
  })
  @ApiResponse({ status: 200, description: 'Seed ejecutado' })
  @ApiResponse({ status: 403, description: 'El seed está deshabilitado en producción' })
  executeSeed() {
    if (
      process.env.NODE_ENV === 'production' ||
      process.env.STAGE === 'prod'
    ) {
      throw new ForbiddenException('El seed está deshabilitado en producción.');
    }

    return this.seedService.runSeed();
  }
}
