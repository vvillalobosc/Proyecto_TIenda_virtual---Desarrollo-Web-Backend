import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ArrayContains,
  Between,
  DataSource,
  ILike,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';

import { validate as isUUID } from 'uuid';
import { ProductImage, Product } from './entities';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('ProductsService');

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,

    private readonly dataSource: DataSource,
  ) {}

  async create(createProductDto: CreateProductDto, user: User) {
    try {
      const { images = [], ...productDetails } = createProductDto;

      const product = this.productRepository.create({
        ...productDetails,
        images: images.map((image) =>
          this.productImageRepository.create({ url: image }),
        ),
        user,
      });

      await this.productRepository.save(product);

      return { ...product, images };
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const {
      limit = 10,
      offset = 0,
      gender = '',
      minPrice,
      maxPrice,
      sizes,
      q: query,
    } = paginationDto;

    const sizesArray = sizes ? sizes.toUpperCase().split(',') : undefined;

    const priceWhere =
      minPrice !== undefined && maxPrice !== undefined
        ? Between(minPrice, maxPrice)
        : minPrice !== undefined
        ? MoreThanOrEqual(minPrice)
        : maxPrice !== undefined
        ? LessThanOrEqual(maxPrice)
        : undefined;

    const products = await this.productRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
      },
      order: {
        id: 'ASC',
      },
      where: {
        isActive: true,
        gender: gender ? gender : undefined,
        price: priceWhere,
        sizes: sizesArray ? ArrayContains(sizesArray) : undefined,
        title: query ? ILike(`%${query}%`) : undefined,
      },
    });

    const totalProducts = await this.productRepository.count({
      where: {
        isActive: true,
        gender: gender ? gender : undefined,
        price: priceWhere,
        sizes: sizesArray ? ArrayContains(sizesArray) : undefined,
        title: query ? ILike(`%${query}%`) : undefined,
      },
    });

    return {
      count: totalProducts,
      pages: Math.ceil(totalProducts / limit),
      products: products.map((product) => ({
        ...product,
        images: product.images.map((img) => img.url),
      })),
    };
  }

  async getStats() {
    const rows = await this.productRepository
      .createQueryBuilder('product')
      .select('product.gender', 'gender')
      .addSelect('COUNT(*)', 'productCount')
      .addSelect('COALESCE(SUM(product.stock), 0)', 'stockUnits')
      .addSelect(
        'COUNT(*) FILTER (WHERE product.stock <= 5)',
        'lowStockCount',
      )
      .where('product.isActive = true')
      .groupBy('product.gender')
      .getRawMany<{
        gender: string;
        productCount: string;
        stockUnits: string;
        lowStockCount: string;
      }>();

    const byGender = rows.map((row) => ({
      gender: row.gender,
      productCount: Number(row.productCount),
      stockUnits: Number(row.stockUnits),
    }));
    return {
      byGender,
      totalProducts: byGender.reduce((sum, row) => sum + row.productCount, 0),
      stockUnits: byGender.reduce((sum, row) => sum + row.stockUnits, 0),
      lowStockProducts: rows.reduce(
        (sum, row) => sum + Number(row.lowStockCount),
        0,
      ),
    };
  }

  async findOne(term: string) {
    let product: Product;

    if (isUUID(term)) {
      product = await this.productRepository.findOneBy({ id: term, isActive: true });
    } else {
      const queryBuilder = this.productRepository.createQueryBuilder('prod');
      product = await queryBuilder
        .where('(UPPER(title) =:title or slug =:slug) and prod.isActive = true', {
          title: term.toUpperCase(),
          slug: term.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images', 'prodImages')
        .getOne();
    }

    if (!product) throw new NotFoundException(`Product with ${term} not found`);

    return product;
  }

  async findOnePlain(term: string) {
    const { images = [], ...rest } = await this.findOne(term);
    return {
      ...rest,
      images: images.map((image) => image.url),
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto, user: User) {
    const { images, ...toUpdate } = updateProductDto;

    const existing = await this.productRepository.findOneBy({ id, isActive: true });
    if (!existing)
      throw new NotFoundException(`Product with id: ${id} not found`);
    const product = await this.productRepository.preload({ id, ...toUpdate });

    if (!product)
      throw new NotFoundException(`Product with id: ${id} not found`);

    // Create query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (images) {
        await queryRunner.manager.delete(ProductImage, { product: { id } });

        product.images = images.map((image) =>
          this.productImageRepository.create({ url: image }),
        );
      }

      // await this.productRepository.save( product );
      product.user = user;

      await queryRunner.manager.save(product);

      await queryRunner.commitTransaction();
      await queryRunner.release();

      return this.findOnePlain(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.handleDBExceptions(error);
    }
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    product.isActive = false;
    await this.productRepository.save(product);
  }

  private handleDBExceptions(error: any) {
    if (error.code === '23505') throw new BadRequestException(error.detail);

    this.logger.error(error);
    // console.log(error)
    throw new InternalServerErrorException(
      'Unexpected error, check server logs',
    );
  }

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');

    try {
      return await query.delete().where({}).execute();
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }
}
