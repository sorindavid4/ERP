import AppTable from "../../../components/common/AppTable";
import { formatDate } from "../../../utils/dateUtils";
import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import type { SlaughterHistoryTableProps } from "../types/SlaughterHistoryTable.types";

import type { TableColumnsType } from "antd";
import { Button, Tag } from "antd";
import { useTranslation } from "react-i18next";

import type { SlaughterHistoryItem } from "../types/slaughterReport.types";

export default function SlaughterHistoryTable({
  data,
  loading = false,
  onViewDetails,
}: SlaughterHistoryTableProps) {
  const { t } = useTranslation("reports");

  const columns: TableColumnsType<SlaughterHistoryItem> = [
    {
      title: t("history.slaughterDate"),
      dataIndex: "slaughterDate",
      key: "slaughterDate",
      render: (value: string) => formatDate(value),
      sorter: (a, b) =>
        new Date(a.slaughterDate).getTime() -
        new Date(b.slaughterDate).getTime(),
    },
    {
      title: t("history.animals"),
      dataIndex: "animalsCount",
      key: "animalsCount",
      align: "right",
    },
    {
      title: t("history.carcasses"),
      dataIndex: "carcassesCount",
      key: "carcassesCount",
      align: "right",
    },
    {
      title: t("history.liveWeight"),
      dataIndex: "liveWeight",
      key: "liveWeight",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)} ${t("units.kg")}`,
    },
    {
      title: t("history.carcassWeight"),
      dataIndex: "carcassWeight",
      key: "carcassWeight",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)} ${t("units.kg")}`,
    },
    {
      title: t("history.carcassYield"),
      dataIndex: "carcassYieldPercentage",
      key: "carcassYieldPercentage",
      align: "right",
      render: (value: number) => (
        <Tag color="blue">
          {formatNumber(value)}%
        </Tag>
      ),
    },
    {
      title: t("history.totalRecovery"),
      dataIndex: "totalRecoveryPercentage",
      key: "totalRecoveryPercentage",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)}%`,
    },
    {
      title: t("history.rawMaterialCost"),
      dataIndex: "acquisitionCost",
      key: "acquisitionCost",
      align: "right",
      render: (value: number) =>
        formatCurrency(value),
    },
    {
      title: t("history.totalCost"),
      dataIndex: "totalCost",
      key: "totalCost",
      align: "right",
      render: (value: number) =>
        formatCurrency(value),
    },
    {
      title: t("history.carcassPrice"),
      dataIndex: "carcassPrice",
      key: "carcassPrice",
      align: "right",
      render: (value: number | null | undefined) => value == null ? "—" : formatCurrency(value),
    },
    {
      title: t("history.actions"),
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Button
          type="link"
          onClick={() => onViewDetails(record.slaughterId)}
        >
          {t("history.details")}
        </Button>
      ),
    },
  ];

  return (
    <AppTable<SlaughterHistoryItem>
      rowKey="slaughterId"
      columns={columns}
      dataSource={data}
      loading={loading}
      scroll={{ x: 1250 }}
      pagination={{
        showTotal: (total) =>
          t("history.totalCount", { count: total }),
      }}
      locale={{
        emptyText: t("history.empty"),
      }}
    />
  );
}
