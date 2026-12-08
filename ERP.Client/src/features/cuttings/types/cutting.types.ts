import type { Dayjs } from "dayjs";

export interface AvailableCuttingCarcass {
  carcassId: string;
  slaughterId: string;
  slaughterLotNumber: string;
  slaughterDate: string;
  initialWeight: number;
  availableWeight: number;
}

export interface CuttingCarcassInput {
  carcassId?: string;
  weight?: number | null;
}

export interface CuttingOutputInput {
  productId?: string;
  quantity?: number | null;
  weight?: number | null;
}

export interface CuttingFormValues {
  cuttingDate: Dayjs;
  notes?: string;
  carcasses: CuttingCarcassInput[];
  outputs: CuttingOutputInput[];
}

export interface CreateCuttingRequest {
  cuttingDate: string;
  notes: string | null;
  carcasses: { carcassId: string; weight: number }[];
  outputs: { productId: string; quantity: number; weight: number | null }[];
}
