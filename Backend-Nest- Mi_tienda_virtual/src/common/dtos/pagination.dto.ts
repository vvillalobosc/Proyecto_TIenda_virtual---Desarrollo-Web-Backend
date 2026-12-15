import { ApiProperty } from '@nestjs/swagger';

import { Type } from 'class-transformer';
import { IsOptional, IsPositive, Min } from 'class-validator';

export class PaginationDto {
  @ApiProperty({
    default: 10,
    description: 'Cantidad máxima de resultados por página',
  })
  @IsOptional()
  @IsPositive()
  @Type(() => Number) // enableImplicitConversions: true
  limit?: number;

  @ApiProperty({
    default: 0,
    description: 'Cantidad de resultados que se omiten',
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number) // enableImplicitConversions: true
  offset?: number;

  @ApiProperty({
    default: '',
    description: 'Filtrar productos por género',
    enum: ['men', 'women', 'unisex', 'kid', ''],
    example: 'men',
  })
  @IsOptional()
  gender?: 'men' | 'women' | 'unisex' | 'kid' | '';

  @ApiProperty({
    required: false,
    description: 'Precio mínimo para filtrar resultados',
    example: 0,
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  minPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Precio máximo para filtrar resultados',
    example: 50,
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  maxPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Filtrar resultados por tallas. Ejemplo: "XS,S,M"',
    isArray: false,
    example: 'XS,S,M',
  })
  @IsOptional()
  @Type(() => String)
  sizes?: string;

  @ApiProperty({
    required: false,
    description: 'Buscar por título del producto',
    example: 'polera',
  })
  @IsOptional()
  @Type(() => String)
  q?: string;
}
