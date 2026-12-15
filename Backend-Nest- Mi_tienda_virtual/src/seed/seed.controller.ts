import { Controller, Get } from '@nestjs/common';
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
      'ADVERTENCIA: este endpoint es público y destructivo. Elimina y vuelve a crear datos de productos y usuarios, invalida cuentas y tokens existentes. No lo ejecutes en producción ni en una base con datos que deban conservarse.',
  })
  @ApiResponse({ status: 200, description: 'Seed ejecutado' })
  executeSeed() {
    return this.seedService.runSeed();
  }
}
