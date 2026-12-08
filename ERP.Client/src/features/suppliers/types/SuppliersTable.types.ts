import type { Supplier } from "./supplier.types";

export interface SuppliersTableProps {
  suppliers: Supplier[];
  isDeleting: boolean;
  onDelete: (id: string) => Promise<void>;
}
