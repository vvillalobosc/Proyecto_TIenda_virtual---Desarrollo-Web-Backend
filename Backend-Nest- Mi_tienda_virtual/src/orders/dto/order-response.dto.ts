import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuthUserResponseDto } from '../../auth/dto/auth-response.dto';

export class CartItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  productId: string;

  @ApiProperty({ example: 'Polera básica unisex' })
  title: string;

  @ApiProperty({ example: 120, description: 'Moneda BOB' })
  price: number;

  @ApiPropertyOptional({ example: '/files/product/imagen.jpg', nullable: true })
  image: string | null;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiPropertyOptional({ example: 'M', nullable: true })
  size: string | null;

  @ApiProperty({ example: 10 })
  stock: number;

  @ApiProperty({ example: 240, description: 'Moneda BOB' })
  subtotal: number;
}

export class CartResponseDto {
  @ApiProperty({ type: [CartItemResponseDto] })
  items: CartItemResponseDto[];

  @ApiProperty({ example: 240, description: 'Moneda BOB' })
  total: number;
}

export class OrderItemResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  productId: string;

  @ApiProperty({ example: 'Polera básica unisex' })
  productTitle: string;

  @ApiProperty({ example: 120, description: 'Moneda BOB' })
  unitPrice: number;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiPropertyOptional({ example: 'M', nullable: true })
  size: string | null;
}

export class OrderResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ type: () => AuthUserResponseDto })
  user: AuthUserResponseDto;

  @ApiProperty({ example: 240, description: 'Moneda BOB' })
  total: number;

  @ApiProperty({ enum: ['pending', 'processed', 'shipped', 'delivered', 'cancelled'] })
  status: string;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
