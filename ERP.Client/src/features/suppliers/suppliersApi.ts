import { apiSlice } from "../../api/apiSlice";
import type { CreateSupplierRequest, Supplier, SupplierOption, UpdateSupplierRequest } from "./types/supplier.types";

export const suppliersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSuppliers: builder.query<Supplier[], void>({
      query: () => "/suppliers",
      providesTags: ["Supplier"],
    }),

    getSupplier: builder.query<Supplier, string>({
      query: (id) => `/suppliers/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Supplier", id },
      ],
    }),

    getSupplierDropdown: builder.query<SupplierOption[], void>({
      query: () => `/suppliers/dropdown`,
      providesTags: ["Supplier"],
    }),

    createSupplier: builder.mutation<
      Supplier,
      CreateSupplierRequest
    >({
      query: (supplier) => ({
        url: "/suppliers",
        method: "POST",
        body: supplier,
      }),
      invalidatesTags: ["Supplier"],
    }),

    updateSupplier: builder.mutation<
      void,
      { id: string; supplier: UpdateSupplierRequest }
    >({
      query: ({ id, supplier }) => ({
        url: `/suppliers/${id}`,
        method: "PUT",
        body: supplier,
      }),
      invalidatesTags: ["Supplier"],
    }),

    deleteSupplier: builder.mutation<void, string>({
      query: (id) => ({
        url: `/suppliers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Supplier"],
    }),
  }),
});

export const {
  useGetSuppliersQuery,
  useGetSupplierQuery,
  useGetSupplierDropdownQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useDeleteSupplierMutation,
} = suppliersApi;
