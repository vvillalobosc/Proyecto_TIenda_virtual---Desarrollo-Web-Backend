import {
  Controller,
  Get,
  Post,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiBody,
  ApiConsumes,
  ApiProperty,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';

import { Response } from 'express';
import { diskStorage } from 'multer';
import { FilesService } from './files.service';

import { fileFilter, fileNamer } from './helpers';

class UploadedProductImageResponseDto {
  @ApiProperty({ example: 'http://localhost:3000/files/product/imagen.jpg' })
  secureUrl: string;

  @ApiProperty({ example: 'imagen.jpg' })
  fileName: string;
}

@ApiTags('Archivos')
@Controller('files')
export class FilesController {
  constructor(
    private readonly filesService: FilesService,
    private readonly configService: ConfigService,
  ) {}

  @Get('product/:imageName')
  @ApiOperation({ summary: 'Obtener una imagen de producto' })
  @ApiProduces('image/*')
  @ApiParam({ name: 'imageName', description: 'Nombre del archivo de imagen' })
  @ApiResponse({ status: 200, description: 'Archivo de imagen' })
  @ApiResponse({ status: 404, description: 'Imagen no encontrada' })
  findProductImage(
    @Res() res: Response,
    @Param('imageName') imageName: string,
  ) {
    const path = this.filesService.getStaticProductImage(imageName);

    res.sendFile(path);
  }

  @Post('product')
  @ApiOperation({
    summary: 'Subir imagen de producto',
    description: 'Acepta archivos JPG, PNG o WebP de hasta 10 MB.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary', description: 'Imagen del producto' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Imagen guardada; devuelve URL y nombre del archivo', type: UploadedProductImageResponseDto })
  @ApiResponse({ status: 400, description: 'Archivo ausente, formato inválido o tamaño excedido' })
  @UseInterceptors(
    FileInterceptor('file', {
      fileFilter: fileFilter,
      limits: { fileSize: 10 * 1024 * 1024 },
      storage: diskStorage({
        destination: './static/products',
        filename: fileNamer,
      }),
    }),
  )
  uploadProductImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Make sure that the file is an image');
    }

    // const secureUrl = `${ file.filename }`;
    const secureUrl = `${this.configService.get('HOST_API')}/files/product/${
      file.filename
    }`;

    return { secureUrl, fileName: file.filename };
  }
}
