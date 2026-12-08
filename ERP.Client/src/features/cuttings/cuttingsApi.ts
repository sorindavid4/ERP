import { apiSlice } from "../../api/apiSlice";
import type { AvailableCuttingCarcass, CreateCuttingRequest } from "./types/cutting.types";

export const cuttingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAvailableCuttingCarcasses: builder.query<AvailableCuttingCarcass[], void>({
      query: () => "/cuttings/available-carcasses",
      providesTags: ["Cutting", "Slaughter"],
    }),
    createCutting: builder.mutation<{ id: string }, CreateCuttingRequest>({
      query: (body) => ({ url: "/cuttings", method: "POST", body }),
      invalidatesTags: (_result, error) => error ? [] : ["Cutting", "Slaughter", "Carcass"],
    }),
  }),
});

export const { useGetAvailableCuttingCarcassesQuery, useCreateCuttingMutation } = cuttingsApi;
