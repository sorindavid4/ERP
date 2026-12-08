import { apiSlice } from "../../api/apiSlice";
import type { SlaughterReport, SlaughterReportFilterValues } from "./types/slaughterReport.types";

export const slaughterReportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSlaughterReports: builder.query<
      SlaughterReport[],
      SlaughterReportFilterValues
    >({
      query: (filters) => ({
        url: "/slaughter-reports",
        params: {
          dateFrom: filters.dateFrom ?? undefined,
          dateTo: filters.dateTo ?? undefined,
          supplierId: filters.supplierId ?? undefined,
        },
      }),
      providesTags: ["Slaughter"],
    }),

    getSlaughterReportById: builder.query<
      SlaughterReport,
      string
    >({
      query: (id) => `/slaughter-reports/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Slaughter", id },
      ],
    }),
  }),
});

export const {
  useGetSlaughterReportsQuery,
  useGetSlaughterReportByIdQuery,
} = slaughterReportsApi;
