import type { SlaughterShipmentCost } from "./slaughterReport.types";

export interface SlaughterCostReportProps {
  shipments: SlaughterShipmentCost[];
  loading?: boolean;
}
