import type { SupplierOption } from "../../suppliers/types/supplier.types";
import type { SlaughterReportFilterValues } from "./slaughterReport.types";

export interface SlaughterReportFiltersProps {
  suppliers: SupplierOption[];
  loading?: boolean;
  onApply: (filters: SlaughterReportFilterValues) => void;
  onReset: () => void;
}
