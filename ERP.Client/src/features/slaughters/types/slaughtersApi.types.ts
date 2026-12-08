export interface SlaughterShipmentRequest {
  shipmentId: string;
  animalsCount: number;
  liveWeight: number;
}

export interface CarcassRequest {
  price: number;
  weight: number;
  headWeight: number;
  jowlWeight: number;
  organsWeight: number;
  legsWeight: number;
}

export interface CreateSlaughterRequest {
  slaughterDate: string;
  dsvCost: number;
  salariesCost: number;
  shipments: SlaughterShipmentRequest[];
  carcasses: CarcassRequest[];
}

export interface SlaughterShipmentResponse {
  shipmentId: string;
  shipmentLotNumber: string;
  animalsCount: number;
  liveWeight: number;
}

export interface CarcassResponse {
  id: string;
  lotId: string;
  lotNumber: string;
  weight: number;
  headWeight: number;
  jowlWeight: number;
  organsWeight: number;
  legsWeight: number;
  createdAt: string;
}

export interface SlaughterResponse {
  id: string;
  lotId: string;
  lotNumber: string;
  slaughterDate: string;
  dsvCost: number;
  salariesCost: number;
  shipments: SlaughterShipmentResponse[];
  carcasses: CarcassResponse[];
}
