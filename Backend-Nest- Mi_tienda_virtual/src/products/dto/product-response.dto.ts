import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AuthUserResponseDto } from '../../auth/dto/auth-response.dto';

export class ProductResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Polera básica unisex' })
  title: string;

  @ApiProperty({ example: 120, description: 'Moneda BOB' })
  price: number;

  @ApiPropertyOptional({ example: 'Prenda de algodón de corte clásico.', nullable: true })
  description: string | null;

  @ApiProperty({ example: 'polera-basica-unisex' })
  slug: string;

  @ApiProperty({ example: 10 })
  stock: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: [String], example: ['S', 'M', 'L'] })
  sizes: string[];

  @ApiProperty({ enum: ['men', 'women', 'kid', 'unisex'], example: 'unisex' })
  gender: string;

  @ApiProperty({ type: [String], example: ['nuevo', 'algodon'] })
  tags: string[];

  @ApiProperty({ type: [String], example: ['/files/product/imagen.jpg'] })
  images: string[];

  @ApiProperty({ type: () => AuthUserResponseDto })
  user: AuthUserResponseDto;
}

export class ProductsPageResponseDto {
  @ApiProperty({ example: 35 })
  count: number;

  @ApiProperty({ example: 4, description: 'Cantidad de páginas disponibles' })
  pages: number;

  @ApiProperty({ type: [ProductResponseDto] })
  products: ProductResponseDto[];
}

export class ProductStatsByGenderDto {
  @ApiProperty({ enum: ['men', 'women', 'kid', 'unisex'] })
  gender: string;

  @ApiProperty({ example: 12 })
  productCount: number;

  @ApiProperty({ example: 140 })
  stockUnits: number;
}

export class ProductStatsResponseDto {
  @ApiProperty({ type: [ProductStatsByGenderDto] })
  byGender: ProductStatsByGenderDto[];

  @ApiProperty({ example: 48 })
  totalProducts: number;

  @ApiProperty({ example: 560 })
  stockUnits: number;

  @ApiProperty({ example: 5 })
  lowStockProducts: number;
}
