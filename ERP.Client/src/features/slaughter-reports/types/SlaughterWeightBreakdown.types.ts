import type { SlaughterWeightBreakdownData } from "./slaughterReport.types";

export interface WeightRow {
  key: string;
  category: string;
  weight: number;
  percentage: number;
}

export interface SlaughterWeightBreakdownProps {
  data: SlaughterWeightBreakdownData;
  loading?: boolean;
}
