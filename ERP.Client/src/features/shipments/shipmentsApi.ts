import { apiSlice } from "../../api/apiSlice";
import type { ReceiveShipmentRequest, Shipment, UpdateShipmentRequest } from "./types/shipment.types";

export const shipmentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getShipments: builder.query<Shipment[], void>({
      query: () => "/shipments",
      providesTags: ["Shipment"],
    }),

    getShipment: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,
      providesTags: (_result, _error, id) => [
        {
          type: "Shipment",
          id,
        },
      ],
    }),

    receiveShipment: builder.mutation<
      Shipment,
      ReceiveShipmentRequest
    >({
      query: (shipment) => ({
        url: "/shipments/receive",
        method: "POST",
        body: shipment,
      }),
      invalidatesTags: ["Shipment"],
    }),

    updateShipment: builder.mutation<
      void,
      {
        id: string;
        shipment: UpdateShipmentRequest;
      }
    >({
      query: ({ id, shipment }) => ({
        url: `/shipments/${id}`,
        method: "PUT",
        body: shipment,
      }),
      invalidatesTags: ["Shipment"],
    }),

    deleteShipment: builder.mutation<void, string>({
      query: (id) => ({
        url: `/shipments/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Shipment"],
    }),
  }),
});

export const {
  useGetShipmentsQuery,
  useGetShipmentQuery,
  useReceiveShipmentMutation,
  useUpdateShipmentMutation,
  useDeleteShipmentMutation,
} = shipmentsApi;
