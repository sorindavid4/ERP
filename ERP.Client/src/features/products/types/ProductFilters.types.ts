export type ProductStatusFilter = "all" | "active" | "inactive";

export interface ProductFiltersProps {
  searchText: string;
  statusFilter: ProductStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProductStatusFilter) => void;
}
