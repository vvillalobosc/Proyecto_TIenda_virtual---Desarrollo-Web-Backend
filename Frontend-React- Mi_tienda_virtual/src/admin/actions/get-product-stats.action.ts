import { tiendaApi } from '@/api/tiendaApi';

export interface ProductStats {
  byGender: {
    gender: string;
    productCount: number;
    stockUnits: number;
  }[];
  totalProducts: number;
  stockUnits: number;
  lowStockProducts: number;
}

export const getProductStatsAction = async () =>
  (await tiendaApi.get<ProductStats>('/products/stats')).data;
