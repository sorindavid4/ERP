export interface SlaughterShipmentReport {
  shipmentId: string;
  supplierName: string;
  animalsCount: number;
  liveWeight: number;
  buyingPrice: number;
  acquisitionCost: number;
}

export interface SlaughterReport {
  carcassPrice?: number | null;
  slaughterId: string;
  slaughterDate: string;
  liveWeight: number;
  carcassWeight: number;
  headWeight: number;
  legsWeight: number;
  jowlWeight: number;
  organsWeight: number;
  totalRecoveredWeight: number;
  unaccountedWeight: number;
  carcassYieldPercentage: number;
  totalRecoveryPercentage: number;
  acquisitionCost: number;
  dsvCost: number;
  salariesCost: number;
  totalCost: number;
  averageCostPerLiveKg: number;
  averageCostPerCarcassKg: number;
  animalsCount: number;
  carcassesCount: number;
  shipments: SlaughterShipmentReport[];
}

export interface SlaughterReportFilterValues {
  dateFrom: string | undefined;
  dateTo: string | undefined;
  supplierId: string | undefined;
}

export interface SlaughterShipmentCost {
  shipmentId: string;
  supplierName: string;
  animalsCount: number;
  liveWeight: number;
  buyingPrice: number;
  acquisitionCost: number;
}

export interface SlaughterReportDetails {
  carcassPrice?: number | null;
  slaughterId: string;
  slaughterDate: string;
  animalsCount: number;
  carcassesCount: number;
  liveWeight: number;
  carcassWeight: number;
  headWeight: number;
  legsWeight: number;
  jowlWeight: number;
  organsWeight: number;
  totalRecoveredWeight: number;
  unaccountedWeight: number;
  carcassYieldPercentage: number;
  totalRecoveryPercentage: number;
  acquisitionCost: number;
  dsvCost: number;
  salariesCost: number;
  totalCost: number;
  averageCostPerLiveKg: number;
  averageCostPerCarcassKg: number;
  shipments: SlaughterShipmentCost[];
}

export interface SlaughterReportSummaryData {
  slaughterCount: number;
  animalsCount: number;
  liveWeight: number;
  carcassWeight: number;
  acquisitionCost: number;
  totalCost: number;
  carcassYieldPercentage: number;
}

export interface SlaughterWeightBreakdownData {
  liveWeight: number;
  carcassWeight: number;
  headWeight: number;
  legsWeight: number;
  jowlWeight: number;
  organsWeight: number;
  totalRecoveredWeight: number;
  unaccountedWeight: number;
  carcassYieldPercentage: number;
  totalRecoveryPercentage: number;
}

export interface SlaughterHistoryItem {
  carcassPrice?: number | null;
  slaughterId: string;
  slaughterDate: string;
  animalsCount: number;
  liveWeight: number;
  carcassWeight: number;
  totalRecoveredWeight: number;
  carcassYieldPercentage: number;
  totalRecoveryPercentage: number;
  acquisitionCost: number;
  totalCost: number;
  carcassesCount: number;
}
