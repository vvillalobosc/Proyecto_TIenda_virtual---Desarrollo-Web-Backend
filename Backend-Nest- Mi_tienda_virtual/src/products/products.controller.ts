import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from './../common/dtos/pagination.dto';
import {
  ProductResponseDto,
  ProductStatsResponseDto,
  ProductsPageResponseDto,
} from './dto/product-response.dto';

import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';
import { ValidRoles } from '../auth/interfaces';

@ApiTags('Productos')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Crear producto' })
  @ApiBody({ type: CreateProductDto })
  @ApiResponse({
    status: 201,
    description: 'Producto creado',
    type: ProductResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Solicitud inválida' })
  @ApiResponse({ status: 403, description: 'Acceso denegado' })
  create(@Body() createProductDto: CreateProductDto, @GetUser() user: User) {
    return this.productsService.create(createProductDto, user);
  }

  @Get()
  @ApiOperation({
    summary: 'Listar y filtrar productos activos',
    description: 'Admite paginación, género, rango de precios, tallas y búsqueda por título.',
  })
  @ApiResponse({ status: 200, description: 'Lista paginada de productos', type: ProductsPageResponseDto })
  findAll(@Query() paginationDto: PaginationDto) {
    // console.log(paginationDto)
    return this.productsService.findAll(paginationDto);
  }

  @Get('stats')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar estadísticas del inventario (administrador)' })
  @ApiResponse({ status: 200, description: 'Totales de productos y stock agrupados por género', type: ProductStatsResponseDto })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  getStats() {
    return this.productsService.getStats();
  }

  @Get(':term')
  @ApiOperation({ summary: 'Buscar producto por UUID, slug o título' })
  @ApiParam({ name: 'term', description: 'UUID, slug o título del producto', example: 'polera-basica-unisex' })
  @ApiResponse({ status: 200, description: 'Producto encontrado', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  findOne(@Param('term') term: string) {
    return this.productsService.findOnePlain(term);
  }

  @Patch(':id')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Actualizar producto (administrador)' })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiBody({ type: UpdateProductDto })
  @ApiResponse({ status: 200, description: 'Producto actualizado', type: ProductResponseDto })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProductDto: UpdateProductDto,
    @GetUser() user: User,
  ) {
    return this.productsService.update(id, updateProductDto, user);
  }

  @Delete(':id')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Desactivar producto (administrador)',
    description: 'Eliminación lógica: marca el producto como inactivo, no lo borra físicamente.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, description: 'Producto desactivado' })
  @ApiResponse({ status: 404, description: 'Producto no encontrado' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(id);
  }
}
