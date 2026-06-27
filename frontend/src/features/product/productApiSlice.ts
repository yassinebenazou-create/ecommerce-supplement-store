import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

type AuthStateShape = {
  auth: {
    user?: {
      token?: string;
    } | null;
  };
};

export interface Product {
  __v: number;
  _id: string;
  brand: string;
  category: string;
  countInStock: number;
  createdAt: string;
  description: string;
  image: string;
  name: string;
  numReviews: number;
  price: number;
  rating: number;
  reviews: Record<string, string>[];
  updatedAt: string;
  user: string;
}

export interface ProductList {
  page: number;
  pages: number;
  products: Product[];
}

export interface ProductLatestList {
  products: Product[];
}

export interface ProductTrendingList {
  products: Product[];
}

type TrendingProduct = 'protein' | 'bcaa';

export const productApiSlice = createApi({
  reducerPath: 'productApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/products',
    prepareHeaders(headers, api) {
      const token = (api.getState() as AuthStateShape).auth.user?.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }

      return headers;
    },
  }),
  endpoints(builder) {
    return {
      fetchProductList: builder.query<
        ProductList,
        {
          keyword?: string;
          page?: number;
          category?: string;
          pageSize?: number;
        }
      >({
        query({ keyword = '', page = 1, category = '', pageSize = 15 }) {
          return `?category=${category}&pageNumber=${page}&keyword=${keyword}&pageSize=${pageSize}`;
        },
      }),

      fetchProductTopList: builder.query<Product[], boolean | void>({
        query() {
          return '/top';
        },
      }),

      fetchProductLatestList: builder.query<ProductLatestList, boolean | void>({
        query() {
          return '/latest';
        },
      }),

      fetchProductTrendingList: builder.query<
        ProductTrendingList,
        TrendingProduct
      >({
        query(category) {
          return `/trending?category=${category}`;
        },
      }),

      fetchProductDetail: builder.query<Product, string>({
        query(id) {
          return `/${id}`;
        },
      }),

      createProduct: builder.mutation<
        Product,
        | Partial<
            Pick<
              Product,
              | 'name'
              | 'price'
              | 'image'
              | 'description'
              | 'brand'
              | 'category'
              | 'countInStock'
            >
          >
        | void
      >({
        query(args) {
          return { url: '/', method: 'POST', body: args || {} };
        },
      }),

      updateProduct: builder.mutation<
        Product,
        {
          name: string;
          price: number;
          image: string;
          description: string;
          brand: string;
          category: string;
          countInStock: number;
          id: string;
        }
      >({
        query(args) {
          return { url: `/${args.id}`, method: 'PUT', body: { ...args } };
        },
      }),

      deleteProduct: builder.mutation<string, string>({
        query(productId) {
          return { url: `/${productId}`, method: 'DELETE' };
        },
      }),

      uploadProductImage: builder.mutation<string, FormData>({
        async queryFn(formData, api) {
          try {
            const token = (api.getState() as AuthStateShape).auth.user?.token;
            const response = await fetch('/api/upload', {
              method: 'POST',
              headers: token
                ? {
                    authorization: `Bearer ${token}`,
                  }
                : undefined,
              body: formData,
            });

            const responseText = await response.text();

            if (!response.ok) {
              let message = responseText || 'Upload failed';

              try {
                const parsed = JSON.parse(responseText) as {
                  message?: string;
                  error?: string;
                };
                message = parsed.message || parsed.error || message;
              } catch {}

              return {
                error: {
                  status: response.status,
                  data: { message },
                } as FetchBaseQueryError,
              };
            }

            return { data: responseText };
          } catch (error) {
            return {
              error: {
                status: 'FETCH_ERROR',
                error: error instanceof Error ? error.message : 'Upload failed',
              } as FetchBaseQueryError,
            };
          }
        },
      }),
    };
  },
});

export const {
  useFetchProductListQuery,
  useFetchProductTopListQuery,
  useFetchProductLatestListQuery,
  useFetchProductTrendingListQuery,
  useFetchProductDetailQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUploadProductImageMutation,
} = productApiSlice;
