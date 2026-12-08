import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import i18n from "../i18n";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: "/api/",
  credentials: "same-origin",
});

const baseQueryWithCsrf: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const request: FetchArgs =
    typeof args === "string" ? { url: args } : { ...args };

  const method = (request.method ?? "GET").toUpperCase();

  const requiresCsrf = !["GET", "HEAD", "OPTIONS"].includes(
    method
  );

  if (requiresCsrf) {
    try {
      const csrfResponse = await fetch("/api/auth/csrf", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      if (!csrfResponse.ok) {
        return {
          error: {
            status: "CUSTOM_ERROR",
            error: i18n.t("errors.csrfToken"),
          },
        };
      }

      const data: { token: string } =
        await csrfResponse.json();

      request.headers = {
        ...Object.fromEntries(
          new Headers(
            request.headers as HeadersInit
          ).entries()
        ),
        "X-CSRF-TOKEN": data.token,
      };
    } catch {
      return {
        error: {
          status: "FETCH_ERROR",
          error: i18n.t("errors.csrfRequest"),
        },
      };
    }
  }

  return rawBaseQuery(request, api, extraOptions);
};

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithCsrf,
  tagTypes: [
    "Auth",
    "Supplier",
    "Shipment",
    "Slaughter",
    "Product",
    "Cutting",
    "Carcass",
  ],
  endpoints: () => ({}),
});
