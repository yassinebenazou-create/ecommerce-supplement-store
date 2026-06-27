import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../../app/store';
import type { OrderDetails } from '../order/orderApiSlice';
import type { Product } from '../product/productApiSlice';

type OrdersByStatus = {
  status: string;
  count: number;
};

type SalesSeriesPoint = {
  label: string;
  totalSales: number;
  orders: number;
};

export interface DashboardSummaryResponse {
  metrics: {
    totalSales: number;
    totalOrders: number;
    totalUsers: number;
    totalProducts: number;
  };
  ordersByStatus: OrdersByStatus[];
  recentOrders: OrderDetails[];
  lowStockProducts: Product[];
  salesSeries: SalesSeriesPoint[];
}

export const adminApiSlice = createApi({
  reducerPath: 'adminApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/admin',
    prepareHeaders(headers, api) {
      const token = (api.getState() as RootState).auth.user?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }

      return headers;
    },
  }),
  endpoints(builder) {
    return {
      dashboardSummary: builder.query<DashboardSummaryResponse, void>({
        query() {
          return '/dashboard';
        },
      }),
    };
  },
});

export const { useDashboardSummaryQuery } = adminApiSlice;
