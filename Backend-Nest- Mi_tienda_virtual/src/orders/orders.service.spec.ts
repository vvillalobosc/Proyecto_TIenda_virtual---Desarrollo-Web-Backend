import { BadRequestException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Cart, CartItem, Order, OrderItem, OrderStatus } from './entities';
import { OrdersService } from './orders.service';

describe('OrdersService checkout', () => {
  const createFixture = (stock: number) => {
    const product = {
      id: 'product-id',
      title: 'Jacket',
      price: 25,
      stock,
      isActive: true,
    };
    const queryBuilder = {
      setLock: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(product),
    };
    const manager = {
      findOne: jest.fn().mockResolvedValue({ id: 'cart-id' }),
      find: jest.fn().mockResolvedValue([
        {
          id: 'cart-item-id',
          quantity: 2,
          size: 'M',
          product: { id: product.id, title: product.title },
        },
      ]),
      createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      create: jest.fn((_entity, values) => values),
      save: jest.fn(async (entity) => entity),
      delete: jest.fn().mockResolvedValue(undefined),
    };
    const queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager,
    };
    const dataSource = {
      createQueryRunner: jest.fn().mockReturnValue(queryRunner),
    };
    const orderRepository = {
      find: jest.fn().mockResolvedValue([]),
    };
    const service = new OrdersService(
      {} as Repository<Cart>,
      {} as Repository<CartItem>,
      orderRepository as unknown as Repository<Order>,
      dataSource as unknown as DataSource,
    );
    return { service, product, manager, queryRunner, orderRepository };
  };

  it('creates an order, reduces stock and clears the cart atomically', async () => {
    const { service, product, manager, queryRunner } = createFixture(5);
    const user = Object.assign(new User(), { id: 'user-id' });

    const order = await service.checkout(user);

    expect(product.stock).toBe(3);
    expect(order.total).toBe(50);
    expect(order.items).toEqual([
      expect.objectContaining({
        productId: 'product-id',
        productTitle: 'Jacket',
        quantity: 2,
        size: 'M',
      }),
    ]);
    expect(manager.delete).toHaveBeenCalledWith(CartItem, { cart: { id: 'cart-id' } });
    expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
    expect(queryRunner.rollbackTransaction).not.toHaveBeenCalled();
  });

  it('rolls back checkout when current stock is insufficient', async () => {
    const { service, manager, queryRunner } = createFixture(1);
    const user = Object.assign(new User(), { id: 'user-id' });

    await expect(service.checkout(user)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(manager.delete).not.toHaveBeenCalled();
    expect(queryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
    expect(queryRunner.commitTransaction).not.toHaveBeenCalled();
  });

  it('builds business reports from non-cancelled sales and order items', async () => {
    const { service, orderRepository } = createFixture(5);
    const month = new Date().toISOString().slice(0, 7);
    orderRepository.find.mockResolvedValue([
      {
        id: 'order-1',
        total: 40,
        status: OrderStatus.PROCESSED,
        createdAt: new Date(`${month}-15T12:00:00.000Z`),
        user: { id: 'customer-1', fullName: 'Cliente Uno' },
        items: [
          {
            productId: 'product-1',
            productTitle: 'Polera',
            unitPrice: 20,
            quantity: 2,
          },
        ],
      },
      {
        id: 'order-2',
        total: 20,
        status: OrderStatus.DELIVERED,
        createdAt: new Date(`${month}-16T12:00:00.000Z`),
        user: { id: 'customer-1', fullName: 'Cliente Uno' },
        items: [
          {
            productId: 'product-1',
            productTitle: 'Polera',
            unitPrice: 20,
            quantity: 1,
          },
        ],
      },
      {
        id: 'order-3',
        total: 99,
        status: OrderStatus.CANCELLED,
        createdAt: new Date(`${month}-17T12:00:00.000Z`),
        user: { id: 'customer-2', fullName: 'Cliente Dos' },
        items: [
          {
            productId: 'product-2',
            productTitle: 'Gorra',
            unitPrice: 99,
            quantity: 1,
          },
        ],
      },
    ] as Order[]);

    const report = await service.getBusinessReports();

    expect(report.summary).toEqual({
      totalOrders: 3,
      salesOrders: 2,
      cancelledOrders: 1,
      revenue: 60,
      averageOrderValue: 30,
      customers: 1,
    });
    expect(report.monthlySales.find((row) => row.month === month)).toEqual({
      month,
      revenue: 60,
      orders: 2,
    });
    expect(report.topProducts).toEqual([
      {
        productId: 'product-1',
        name: 'Polera',
        units: 3,
        revenue: 60,
      },
    ]);
  });
});
