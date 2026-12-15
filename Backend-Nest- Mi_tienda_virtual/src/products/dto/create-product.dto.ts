import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsIn, IsInt, IsNumber, IsOptional,
         IsPositive, IsString, MinLength, Min
} from 'class-validator';


export class CreateProductDto {

    @ApiProperty({
        description: 'Nombre único del producto',
        minLength: 1,
        example: 'Polera básica unisex',
    })
    @IsString()
    @MinLength(1)
    title: string;

    @ApiPropertyOptional({
        example: 120,
        minimum: 0.01,
        description: 'Precio del producto en bolivianos (BOB)',
    })
    @IsNumber()
    @IsPositive()
    @IsOptional()
    price?: number;

    @ApiPropertyOptional({ example: 'Prenda de algodón de corte clásico.' })
    @IsString()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({
        example: 'polera-basica-unisex',
        description: 'Identificador URL amigable; se genera desde el nombre si se omite',
    })
    @IsString()
    @IsOptional()
    slug?: string;

    @ApiPropertyOptional({
        example: 10,
        minimum: 0,
        description: 'Unidades disponibles en inventario',
    })
    @IsInt()
    @Min(0)
    @IsOptional()
    stock?: number; 

    @ApiProperty({ type: [String], example: ['S', 'M', 'L'], description: 'Tallas disponibles' })
    @IsString({ each: true })
    @IsArray()
    sizes: string[]

    @ApiProperty({
        enum: ['men', 'women', 'kid', 'unisex'],
        example: 'unisex',
        description: 'Género o categoría del producto',
    })
    @IsIn(['men','women','kid','unisex'])
    gender: string;

    @ApiPropertyOptional({ type: [String], example: ['nuevo', 'algodon'] })
    @IsString({ each: true })
    @IsArray()
    @IsOptional()
    tags: string[];

    @ApiPropertyOptional({
        type: [String],
        example: ['polera-basica-unisex-1.jpg'],
        description: 'Nombres de archivo de imágenes de producto cargadas previamente',
    })
    @IsString({ each: true })
    @IsArray()
    @IsOptional()
    images?: string[];


}
