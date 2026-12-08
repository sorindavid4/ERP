import type { SlaughterHistoryItem } from "./slaughterReport.types";

export interface SlaughterHistoryTableProps {
  data: SlaughterHistoryItem[];
  loading?: boolean;
  onViewDetails: (slaughterId: string) => void;
}
