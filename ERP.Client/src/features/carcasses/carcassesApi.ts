import { apiSlice } from "../../api/apiSlice";
import type { CarcassDetails, CarcassFilters, CarcassPage, UpdateCarcassRequest } from "./types/carcass.types";

export const carcassesApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    getCarcasses: builder.query<CarcassPage, CarcassFilters>({
      query: filters => ({ url: "/carcasses", params: filters }),
      providesTags: ["Carcass"],
    }),
    getCarcassById: builder.query<CarcassDetails, string>({
      query: id => `/carcasses/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Carcass", id }],
    }),
    updateCarcass: builder.mutation<void, { id: string; body: UpdateCarcassRequest }>({
      query: ({ id, body }) => ({ url: `/carcasses/${encodeURIComponent(id)}`, method: "PUT", body }),
      invalidatesTags: (_result, error) => error ? [] : ["Carcass", "Slaughter", "Cutting"],
    }),
    deleteCarcass: builder.mutation<void, string>({
      query: id => ({ url: `/carcasses/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, error) => error ? [] : ["Carcass", "Slaughter", "Cutting"],
    }),
  }),
});

export const { useGetCarcassesQuery, useGetCarcassByIdQuery, useUpdateCarcassMutation, useDeleteCarcassMutation } = carcassesApi;
