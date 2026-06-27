import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../../app/store';

type ShippingAddress = {
  address: string;
  city: string;
  postalCode: string;
  country: string;
};

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

interface OrderCreateResponse {
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  _id: string;
  user: string;
  orderItems: {
    _id: string;
    product: string;
    name: string;
    image: string;
    price: string;
    qty: number;
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface OrderCreateRequestBody {
  orderItems: {
    product: string;
    name: string;
    image: string;
    price: number;
    qty: number;
  }[];
  shippingAddress: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  status?: OrderStatus;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
}

interface MyOrder {
  shippingAddress: ShippingAddress;
  paymentResult?: {
    id: string;
    status: string;
    update_time: string;
    email_address: string;
  };
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  _id: string;
  user: string;
  orderItems: {
    _id: string;
    product: string;
    name: string;
    image: string;
    price: string;
    qty: number;
  }[];
  paymentMethod: string;
  status?: OrderStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
  paidAt?: string;
  deliveredAt?: string;
}

export interface OrderDetails {
  shippingAddress: ShippingAddress;
  paymentResult?: {
    id: string;
    status: string;
    update_time: string;
    email_address: string;
  };
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
  isPaid: boolean;
  isDelivered: boolean;
  _id: string;
  user: { _id: string; name: string; email: string };
  orderItems: {
    _id: string;
    product: string;
    name: string;
    image: string;
    price: string;
    qty: number;
  }[];
  paymentMethod: string;
  status?: OrderStatus;
  createdAt: string;
  updatedAt: string;
  __v: number;
  paidAt?: string;
  deliveredAt?: string;
}

export interface OrderListResponse {
  orders: OrderDetails[];
  page: number;
  pages: number;
  totalOrders: number;
}

export const orderApiSlice = createApi({
  reducerPath: 'orderApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/orders',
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
      createOrder: builder.mutation<
        OrderCreateResponse,
        OrderCreateRequestBody
      >({
        query(args) {
          return {
            url: '/',
            method: 'POST',
            body: { ...args },
          };
        },
      }),

      myOrders: builder.query<MyOrder[], boolean | void>({
        query() {
          return {
            url: '/myorders',
            method: 'GET',
          };
        },
      }),

      orderDetails: builder.query<OrderDetails, string>({
        query(orderId) {
          return {
            url: `/${orderId}`,
            method: 'GET',
          };
        },
      }),

      orderList: builder.query<
        OrderListResponse,
        { page?: number; status?: string; pageSize?: number } | void
      >({
        query(args) {
          const page = args?.page || 1;
          const status = args?.status || 'All';
          const pageSize = args?.pageSize || 10;

          return {
            url: `/?pageNumber=${page}&status=${status}&pageSize=${pageSize}`,
            method: 'GET',
          };
        },
      }),

      payOrder: builder.mutation<
        OrderDetails,
        { orderId: string; paymentId: string }
      >({
        query({ orderId, paymentId }) {
          return {
            url: `/${orderId}/pay`,
            method: 'PUT',
            body: { id: paymentId },
          };
        },
      }),

      markOrderDelivered: builder.mutation<
        OrderDetails,
        string
      >({
        query(orderId) {
          return {
            url: `/${orderId}/deliver`,
            method: 'PUT',
          };
        },
      }),

      updateOrderStatus: builder.mutation<
        OrderDetails,
        { orderId: string; status: OrderStatus }
      >({
        query({ orderId, status }) {
          return {
            url: `/${orderId}/status`,
            method: 'PUT',
            body: { status },
          };
        },
      }),
    };
  },
});

export const {
  useCreateOrderMutation,
  useMyOrdersQuery,
  useOrderDetailsQuery,
  useOrderListQuery,
  usePayOrderMutation,
  useMarkOrderDeliveredMutation,
  useUpdateOrderStatusMutation,
} = orderApiSlice;
