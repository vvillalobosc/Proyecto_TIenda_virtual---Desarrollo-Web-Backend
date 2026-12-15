import { ApiProperty } from '@nestjs/swagger';

export class BusinessReportSummaryDto {
  @ApiProperty({ example: 120 })
  totalOrders: number;

  @ApiProperty({ example: 110, description: 'Pedidos no cancelados' })
  salesOrders: number;

  @ApiProperty({ example: 10 })
  cancelledOrders: number;

  @ApiProperty({ example: 15000.5, description: 'Moneda BOB' })
  revenue: number;

  @ApiProperty({ example: 136.37, description: 'Moneda BOB' })
  averageOrderValue: number;

  @ApiProperty({ example: 45 })
  customers: number;
}

export class BusinessReportStatusDto {
  @ApiProperty({ enum: ['pending', 'processed', 'shipped', 'delivered', 'cancelled'] })
  status: string;

  @ApiProperty({ example: 12 })
  count: number;
}

export class BusinessReportMonthlySalesDto {
  @ApiProperty({ example: '2026-12', description: 'Mes en formato YYYY-MM' })
  month: string;

  @ApiProperty({ example: 2500, description: 'Moneda BOB' })
  revenue: number;

  @ApiProperty({ example: 18 })
  orders: number;
}

export class BusinessReportTopProductDto {
  @ApiProperty({ format: 'uuid' })
  productId: string;

  @ApiProperty({ example: 'Polera básica unisex' })
  name: string;

  @ApiProperty({ example: 35 })
  units: number;

  @ApiProperty({ example: 4200, description: 'Moneda BOB' })
  revenue: number;
}

export class BusinessReportRecentOrderDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Ana Pérez' })
  customer: string;

  @ApiProperty({ example: 250, description: 'Moneda BOB' })
  total: number;

  @ApiProperty({ enum: ['pending', 'processed', 'shipped', 'delivered', 'cancelled'] })
  status: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export class BusinessReportsResponseDto {
  @ApiProperty({ type: String, format: 'date-time' })
  generatedAt: Date;

  @ApiProperty({ type: BusinessReportSummaryDto })
  summary: BusinessReportSummaryDto;

  @ApiProperty({ type: [BusinessReportStatusDto] })
  ordersByStatus: BusinessReportStatusDto[];

  @ApiProperty({ type: [BusinessReportMonthlySalesDto] })
  monthlySales: BusinessReportMonthlySalesDto[];

  @ApiProperty({ type: [BusinessReportTopProductDto] })
  topProducts: BusinessReportTopProductDto[];

  @ApiProperty({ type: [BusinessReportRecentOrderDto] })
  recentOrders: BusinessReportRecentOrderDto[];
}
