import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { Cart, CartItem, Order, OrderItem, OrderStatus } from './entities';

const allowedOrderTransitions: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.PROCESSED, OrderStatus.CANCELLED],
  [OrderStatus.PROCESSED]: [OrderStatus.SHIPPED, OrderStatus.CANCELLED],
  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED],
  [OrderStatus.DELIVERED]: [],
  [OrderStatus.CANCELLED]: [],
};

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly dataSource: DataSource,
  ) {}

  async getCart(user: User) {
    const cart = await this.getOrCreateCart(user);
    const items = await this.cartItemRepository.find({
      where: { cart: { id: cart.id } },
      relations: { product: true },
      order: { id: 'ASC' },
    });
    return this.presentCart(items);
  }

  async addCartItem(user: User, dto: AddCartItemDto) {
    const product = await this.dataSource.getRepository(Product).findOneBy({
      id: dto.productId,
      isActive: true,
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    if (product.stock < dto.quantity) {
      throw new BadRequestException('No hay suficiente stock disponible');
    }
    if (product.sizes.length && (!dto.size || !product.sizes.includes(dto.size))) {
      throw new BadRequestException('Selecciona una talla válida para este producto');
    }

    const cart = await this.getOrCreateCart(user);
    const item = await this.cartItemRepository.findOne({
      where: {
        cart: { id: cart.id },
        product: { id: product.id },
        size: dto.size ?? '',
      },
    });
    const quantity = (item?.quantity ?? 0) + dto.quantity;
    if (quantity > product.stock) {
      throw new BadRequestException('La cantidad supera el stock disponible');
    }

    if (item) {
      item.quantity = quantity;
      await this.cartItemRepository.save(item);
    } else {
      await this.cartItemRepository.save(
        this.cartItemRepository.create({
          cart,
          product,
          size: dto.size ?? '',
          quantity,
        }),
      );
    }
    return this.getCart(user);
  }

  async updateCartItem(user: User, itemId: string, dto: UpdateCartItemDto) {
    const item = await this.findCartItem(user, itemId);
    if (dto.quantity > item.product.stock) {
      throw new BadRequestException('La cantidad supera el stock disponible');
    }
    item.quantity = dto.quantity;
    await this.cartItemRepository.save(item);
    return this.getCart(user);
  }

  async removeCartItem(user: User, itemId: string) {
    const item = await this.findCartItem(user, itemId);
    await this.cartItemRepository.remove(item);
    return this.getCart(user);
  }

  async checkout(user: User) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const cart = await queryRunner.manager.findOne(Cart, {
        where: { user: { id: user.id } },
      });
      if (!cart) throw new BadRequestException('El carrito está vacío');

      const items = await queryRunner.manager.find(CartItem, {
        where: { cart: { id: cart.id } },
        relations: { product: true },
      });
      if (!items.length) throw new BadRequestException('El carrito está vacío');

      const orderItems: OrderItem[] = [];
      let total = 0;
      for (const item of items) {
        const product = await queryRunner.manager
          .createQueryBuilder(Product, 'product')
          .setLock('pessimistic_write')
          .where('product.id = :id', { id: item.product.id })
          .getOne();

        if (!product || !product.isActive || product.stock < item.quantity) {
          throw new BadRequestException(
            `Stock insuficiente para ${item.product.title}`,
          );
        }

        product.stock -= item.quantity;
        await queryRunner.manager.save(product);
        total += product.price * item.quantity;
        orderItems.push(
          queryRunner.manager.create(OrderItem, {
            productId: product.id,
            productTitle: product.title,
            unitPrice: product.price,
            quantity: item.quantity,
            size: item.size || null,
          }),
        );
      }

      const order = queryRunner.manager.create(Order, {
        user,
        total,
        status: OrderStatus.PENDING,
        items: orderItems,
      });
      const savedOrder = await queryRunner.manager.save(order);
      await queryRunner.manager.delete(CartItem, { cart: { id: cart.id } });
      await queryRunner.commitTransaction();
      return savedOrder;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  getMyOrders(user: User) {
    return this.orderRepository.find({
      where: { user: { id: user.id } },
      order: { createdAt: 'DESC' },
    });
  }

  getAllOrders() {
    return this.orderRepository.find({ order: { createdAt: 'DESC' } });
  }

  async getBusinessReports() {
    const orders = await this.orderRepository.find({
      order: { createdAt: 'DESC' },
    });
    const salesOrders = orders.filter(
      (order) => order.status !== OrderStatus.CANCELLED,
    );
    const revenue = salesOrders.reduce((sum, order) => sum + order.total, 0);
    const monthlySales = Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date();
      monthDate.setUTCDate(1);
      monthDate.setUTCHours(0, 0, 0, 0);
      monthDate.setUTCMonth(monthDate.getUTCMonth() - (5 - index));
      return {
        month: monthDate.toISOString().slice(0, 7),
        revenue: 0,
        orders: 0,
      };
    });
    const monthlySalesByMonth = new Map(
      monthlySales.map((row) => [row.month, row]),
    );
    const products = new Map<
      string,
      { productId: string; name: string; units: number; revenue: number }
    >();

    for (const order of salesOrders) {
      const month = monthlySalesByMonth.get(
        order.createdAt.toISOString().slice(0, 7),
      );
      if (month) {
        month.revenue += order.total;
        month.orders += 1;
      }

      for (const item of order.items ?? []) {
        const product = products.get(item.productId) ?? {
          productId: item.productId,
          name: item.productTitle,
          units: 0,
          revenue: 0,
        };
        product.units += item.quantity;
        product.revenue += item.unitPrice * item.quantity;
        products.set(item.productId, product);
      }
    }

    const ordersByStatus = Object.values(OrderStatus).map((status) => ({
      status,
      count: orders.filter((order) => order.status === status).length,
    }));

    return {
      generatedAt: new Date().toISOString(),
      summary: {
        totalOrders: orders.length,
        salesOrders: salesOrders.length,
        cancelledOrders: orders.length - salesOrders.length,
        revenue,
        averageOrderValue: salesOrders.length ? revenue / salesOrders.length : 0,
        customers: new Set(
          salesOrders.map((order) => order.user?.id).filter(Boolean),
        ).size,
      },
      ordersByStatus,
      monthlySales,
      topProducts: Array.from(products.values())
        .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
        .slice(0, 5),
      recentOrders: orders.slice(0, 10).map((order) => ({
        id: order.id,
        customer: order.user?.fullName ?? 'Cliente',
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
      })),
    };
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    return this.dataSource.transaction(async (manager) => {
      await manager.query(
        'SELECT id FROM "orders" WHERE id = $1 FOR UPDATE',
        [id],
      );
      const order = await manager.findOne(Order, {
        where: { id },
        relations: { items: true },
      });
      if (!order) throw new NotFoundException('Pedido no encontrado');
      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException('Un pedido cancelado no puede modificarse');
      }
      if (!allowedOrderTransitions[order.status].includes(dto.status)) {
        throw new BadRequestException(
          `No se puede cambiar el pedido de ${order.status} a ${dto.status}`,
        );
      }
      if (dto.status === OrderStatus.CANCELLED) {
        for (const item of order.items) {
          await manager.increment(
            Product,
            { id: item.productId },
            'stock',
            item.quantity,
          );
        }
      }
      order.status = dto.status;
      return manager.save(order);
    });
  }

  private async getOrCreateCart(user: User) {
    let cart = await this.cartRepository.findOne({
      where: { user: { id: user.id } },
    });
    if (!cart) {
      cart = await this.cartRepository.save(this.cartRepository.create({ user }));
    }
    return cart;
  }

  private async findCartItem(user: User, id: string) {
    const item = await this.cartItemRepository.findOne({
      where: { id, cart: { user: { id: user.id } } },
      relations: { product: true, cart: { user: true } },
    });
    if (!item) throw new NotFoundException('Producto no encontrado en el carrito');
    return item;
  }

  private presentCart(items: CartItem[]) {
    const products = items.map((item) => ({
      id: item.id,
      productId: item.product.id,
      title: item.product.title,
      price: item.product.price,
      image: item.product.images?.[0]?.url ?? null,
      quantity: item.quantity,
      size: item.size || null,
      stock: item.product.stock,
      subtotal: item.product.price * item.quantity,
    }));
    return {
      items: products,
      total: products.reduce((sum, item) => sum + item.subtotal, 0),
    };
  }
}
