import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AddCartItemDto {
  @ApiProperty({ format: 'uuid', example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({ example: 'M', description: 'Talla elegida, si aplica' })
  @IsOptional()
  @IsString()
  size?: string;
}
