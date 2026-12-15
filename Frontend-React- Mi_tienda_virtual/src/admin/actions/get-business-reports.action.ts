import { tiendaApi } from '@/api/tiendaApi';

export interface BusinessReports {
  generatedAt: string;
  summary: {
    totalOrders: number;
    salesOrders: number;
    cancelledOrders: number;
    revenue: number;
    averageOrderValue: number;
    customers: number;
  };
  ordersByStatus: {
    status: string;
    count: number;
  }[];
  monthlySales: {
    month: string;
    revenue: number;
    orders: number;
  }[];
  topProducts: {
    productId: string;
    name: string;
    units: number;
    revenue: number;
  }[];
  recentOrders: {
    id: string;
    customer: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
}

export const getBusinessReportsAction = async () =>
  (await tiendaApi.get<BusinessReports>('/orders/reports')).data;
