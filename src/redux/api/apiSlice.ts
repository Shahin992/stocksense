import { baseApi } from './baseApi';

export const apiSlice = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<any, void>({
      query: () => '/products',
      providesTags: ['Product'],
    }),
    createProduct: builder.mutation<any, any>({
      query: (data) => ({
        url: '/products',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Product'],
    }),
    getCategories: builder.query<any, void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    createCategory: builder.mutation<any, any>({
      query: (data) => ({
        url: '/categories',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Category'],
    }),
    getOrders: builder.query<any, void>({
      query: () => '/orders',
      providesTags: ['Order'],
    }),
    createOrder: builder.mutation<any, any>({
      query: (data) => ({
        url: '/orders',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order', 'Product', 'ActivityLog'],
    }),
    updateOrderStatus: builder.mutation<any, {id: string, status: string}>({
      query: ({id, status}) => ({
        url: `/orders/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Order', 'ActivityLog'],
    }),
    getActivityLogs: builder.query<any, void>({
      query: () => '/activity-logs',
      providesTags: ['ActivityLog'],
    }),
    getRestockQueue: builder.query<any, void>({
      query: () => '/restock-queue',
      providesTags: ['Product'],
    }),
    getDashboardStats: builder.query<any, void>({
      query: () => '/dashboard/stats',
      providesTags: ['Dashboard', 'Order', 'Product', 'ActivityLog'],
    }),
    updateProductStock: builder.mutation<any, {id: string, stockQuantity: number}>({
      query: ({id, stockQuantity}) => ({
        url: `/products/${id}/update-stock`,
        method: 'PATCH',
        body: { stockQuantity },
      }),
      invalidatesTags: ['Product', 'Dashboard'],
    }),
    updateProduct: builder.mutation<any, {id: string, data: any}>({
      query: ({id, data}) => ({
        url: `/products/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Product', 'Dashboard'],
    }),
    deleteProduct: builder.mutation<any, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Product', 'Dashboard'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useCreateProductMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useGetActivityLogsQuery,
  useGetRestockQueueQuery,
  useGetDashboardStatsQuery,
  useUpdateProductStockMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
} = apiSlice;
