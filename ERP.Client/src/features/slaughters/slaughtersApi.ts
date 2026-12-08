import { apiSlice } from "../../api/apiSlice";
import type { CreateSlaughterRequest, SlaughterResponse } from "./types/slaughtersApi.types";

export const slaughtersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createSlaughter: builder.mutation<
      SlaughterResponse,
      CreateSlaughterRequest
    >({
      query: (body) => ({
        url: "/slaughters",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Shipment", "Slaughter", "Carcass"],
    }),
  }),
});

export const {
  useCreateSlaughterMutation,
} = slaughtersApi;
