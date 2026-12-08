export interface UpdateCarcassRequest {
  price: number;
  weight: number;
  headWeight: number;
  legsWeight: number;
  jowlWeight: number;
  organsWeight: number;
}

export interface Carcass extends UpdateCarcassRequest {
  id: string;
  slaughterId: string;
  slaughterLotNumber: string;
  slaughterDate: string;
  lotId: string;
  lotNumber: string;
  createdAt: string;
  status: number;
  initialWeight: number;
  consumedWeight: number;
  availableWeight: number;
}

export interface CarcassDetails extends Carcass {
  slaughterOrigins: { shipmentId: string; shipmentLotNumber: string; supplierId: string }[];
  consumptions: { cuttingId: string; cuttingLotNumber: string; cuttingDate: string; weight: number }[];
}

export interface CarcassFilters {
  page: number;
  pageSize: number;
  carcassStatus?: number;
  slaughterLotNumber?: string;
}

export interface CarcassPage {
  items: Carcass[];
  totalCount: number;
  page: number;
  pageSize: number;
}
