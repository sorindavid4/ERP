import { SearchOutlined } from "@ant-design/icons";
import { Input, Select, Space } from "antd";
import { useTranslation } from "react-i18next";
import type { ProductFiltersProps, ProductStatusFilter } from "../types/ProductFilters.types";

export default function ProductFilters({ searchText, statusFilter, onSearchChange, onStatusChange }: ProductFiltersProps) {
  const { t } = useTranslation("products");
  return (<Space wrap style={{ width: "100%" }}>
    <Input
      allowClear
      prefix={<SearchOutlined />}
      placeholder={t("page.searchPlaceholder")}
      value={searchText}
      onChange={(event) => onSearchChange(event.target.value)}
      style={{ width: 360, maxWidth: "100%" }}
    />

    <Select<ProductStatusFilter>
      value={statusFilter}
      onChange={onStatusChange}
      style={{ width: 180 }}
      options={[
        {
          value: "active",
          label: t("page.statusFilter.active"),
        },
        {
          value: "inactive",
          label: t("page.statusFilter.inactive"),
        },
        {
          value: "all",
          label: t("page.statusFilter.all"),
        },
      ]}
    />
  </Space>
  );
}
