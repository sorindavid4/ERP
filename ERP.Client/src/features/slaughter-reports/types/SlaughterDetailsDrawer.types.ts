import type { SlaughterReportDetails } from "./slaughterReport.types";

export interface SlaughterDetailsDrawerProps {
  open: boolean;
  loading?: boolean;
  data?: SlaughterReportDetails;
  onClose: () => void;
}
