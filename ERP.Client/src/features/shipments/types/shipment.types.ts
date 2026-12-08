import type { Dayjs } from "dayjs";

export interface Shipment {
  id: string;
  supplierId: string;
  supplierName: string;
  lotId: string;
  lotNumber: string;
  arrivalDate: string;
  departureDate: string;
  driverName: string;
  vehicleRegistrationNumber?: string;
  documentNumber?: string;
  animalsCount: number;
  liveAnimalsCount: number;
  slaughteredAnimalsCount?: number;
  deadAnimalsCount?: number;
  animalsLiveWeight: number;
  buyingPrice: number;
  cost: number;
  otherCosts: number;
}

export interface ReceiveShipmentRequest {
  supplierId: string;
  driverName: string;
  arrivalDate: string;
  vehicleRegistrationNumber?: string;
  documentNumber?: string;
  animalsCount: number;
  animalsLiveWeight: number;
  buyingPrice: number;
  cost: number;
  otherCosts: number;
}

export interface UpdateShipmentRequest {
  supplierId: string;
  arrivalDate: string;
  departureDate?: string;
  driverName: string;
  vehicleRegistrationNumber?: string;
  documentNumber?: string;
  animalsLiveWeight: number;
  buyingPrice: number;
  cost: number;
  otherCosts: number;
}

export interface EditShipmentFormValues {
  supplierId: string;
  arrivalDate: Dayjs;
  departureDate?: Dayjs;
  driverName: string;
  vehicleRegistrationNumber?: string;
  documentNumber?: string;
  animalsLiveWeight: number;
  buyingPrice: number;
  cost: number;
  otherCosts: number;
}

export interface ReceiveShipmentFormValues {
  supplierId: string;
  arrivalDate: Dayjs;
  driverName: string;
  vehicleRegistrationNumber?: string;
  documentNumber?: string;
  animalsCount: number;
  animalsLiveWeight: number;
  buyingPrice: number;
  cost: number;
  otherCosts: number;
}
