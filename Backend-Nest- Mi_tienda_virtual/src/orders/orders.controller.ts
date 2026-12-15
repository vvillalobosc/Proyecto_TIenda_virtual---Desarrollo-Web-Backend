import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';
import { ValidRoles } from '../auth/interfaces';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import {
  BusinessReportsResponseDto,
} from './dto/business-reports-response.dto';
import { CartResponseDto, OrderResponseDto } from './dto/order-response.dto';
import { OrdersService } from './orders.service';

@ApiTags('Carrito y pedidos')
@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('cart')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar el carrito del usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Carrito y total calculado', type: CartResponseDto })
  @ApiResponse({ status: 401, description: 'JWT ausente o inválido' })
  getCart(@GetUser() user: User) {
    return this.ordersService.getCart(user);
  }

  @Post('cart/items')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Agregar un producto al carrito' })
  @ApiBody({ type: AddCartItemDto })
  @ApiResponse({ status: 201, description: 'Producto agregado; devuelve el carrito actualizado', type: CartResponseDto })
  @ApiResponse({ status: 400, description: 'Cantidad, talla o stock inválido' })
  addCartItem(@GetUser() user: User, @Body() dto: AddCartItemDto) {
    return this.ordersService.addCartItem(user, dto);
  }

  @Patch('cart/items/:id')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Cambiar la cantidad de un producto del carrito' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID del elemento del carrito' })
  @ApiBody({ type: UpdateCartItemDto })
  @ApiResponse({ status: 200, description: 'Carrito actualizado', type: CartResponseDto })
  @ApiResponse({ status: 404, description: 'Elemento no encontrado en el carrito del usuario' })
  updateCartItem(
    @GetUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.ordersService.updateCartItem(user, id, dto);
  }

  @Delete('cart/items/:id')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Quitar un producto del carrito' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID del elemento del carrito' })
  @ApiResponse({ status: 200, description: 'Carrito actualizado', type: CartResponseDto })
  @ApiResponse({ status: 404, description: 'Elemento no encontrado en el carrito del usuario' })
  removeCartItem(@GetUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.removeCartItem(user, id);
  }

  @Post('orders/checkout')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Confirmar la compra',
    description: 'Crea el pedido, descuenta el stock y vacía el carrito en una transacción.',
  })
  @ApiResponse({ status: 201, description: 'Pedido creado', type: OrderResponseDto })
  @ApiResponse({ status: 400, description: 'Carrito vacío o stock insuficiente' })
  checkout(@GetUser() user: User) {
    return this.ordersService.checkout(user);
  }

  @Get('orders/mine')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar los pedidos del usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Historial propio ordenado por fecha', type: OrderResponseDto, isArray: true })
  getMyOrders(@GetUser() user: User) {
    return this.ordersService.getMyOrders(user);
  }

  @Get('orders')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar todos los pedidos (administrador)' })
  @ApiResponse({ status: 200, description: 'Pedidos de todos los usuarios', type: OrderResponseDto, isArray: true })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  getAllOrders() {
    return this.ordersService.getAllOrders();
  }

  @Get('orders/reports')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Consultar reportes del negocio (administrador)',
    description:
      'Resumen de ventas no canceladas, estados de pedidos, últimos seis meses, productos más vendidos y pedidos recientes.',
  })
  @ApiResponse({ status: 200, description: 'Datos agregados para los reportes del negocio', type: BusinessReportsResponseDto })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  getBusinessReports() {
    return this.ordersService.getBusinessReports();
  }

  @Patch('orders/:id/status')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Actualizar el estado de un pedido (administrador)' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID del pedido' })
  @ApiBody({ type: UpdateOrderStatusDto })
  @ApiResponse({ status: 200, description: 'Estado actualizado', type: OrderResponseDto })
  @ApiResponse({ status: 400, description: 'Transición de estado no permitida' })
  @ApiResponse({ status: 404, description: 'Pedido no encontrado' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto);
  }
}
