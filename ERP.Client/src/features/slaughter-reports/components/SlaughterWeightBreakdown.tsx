import { formatNumber, percentageOf } from "../../../utils/numberUtils";
import { WEIGHT_CATEGORIES } from "../constants/weightCategories";
import type { SlaughterWeightBreakdownProps, WeightRow } from "../types/SlaughterWeightBreakdown.types";

import type { TableColumnsType } from "antd";
import { Card, Col, Progress, Row, Statistic, Table } from "antd";
import { useTranslation } from "react-i18next";

export default function SlaughterWeightBreakdown({
  data,
  loading = false,
}: SlaughterWeightBreakdownProps) {
  const { t } = useTranslation("reports");

  const rows: WeightRow[] = WEIGHT_CATEGORIES.map(({ key, label, field }) => ({
    key,
    category: t(label),
    weight: data[field],
    percentage: percentageOf(data[field], data.liveWeight),
  }));

  const columns: TableColumnsType<WeightRow> = [
    {
      title: t("weights.category"),
      dataIndex: "category",
      key: "category",
    },
    {
      title: t("weights.weight"),
      dataIndex: "weight",
      key: "weight",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)} ${t("units.kg")}`,
    },
    {
      title: t("weights.percentageOfLiveWeight"),
      dataIndex: "percentage",
      key: "percentage",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)}%`,
    },
  ];

  return (
    <Card title={t("weights.title")} loading={loading}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12}>
          <Statistic
            title={t("weights.liveWeightTotal")}
            value={data.liveWeight}
            suffix={t("units.kg")}
            formatter={(value) =>
              formatNumber(Number(value))
            }
          />
        </Col>

        <Col xs={24} sm={12}>
          <Statistic
            title={t("weights.totalRecoveredWeight")}
            value={data.totalRecoveredWeight}
            suffix={t("units.kg")}
            formatter={(value) =>
              formatNumber(Number(value))
            }
          />
        </Col>

        <Col span={24}>
          <div style={{ marginBottom: 8 }}>
            {t("weights.carcassYield")}
          </div>

          <Progress
            percent={Math.min(
              100,
              Math.max(0, data.carcassYieldPercentage),
            )}
            format={() =>
              `${formatNumber(data.carcassYieldPercentage)}%`
            }
          />
        </Col>

        <Col span={24}>
          <div style={{ marginBottom: 8 }}>
            {t("weights.totalRecoveryYield")}
          </div>

          <Progress
            percent={Math.min(
              100,
              Math.max(0, data.totalRecoveryPercentage),
            )}
            format={() =>
              `${formatNumber(data.totalRecoveryPercentage)}%`
            }
          />
        </Col>
      </Row>

      <Table<WeightRow>
        style={{ marginTop: 24 }}
        rowKey="key"
        columns={columns}
        dataSource={rows}
        pagination={false}
        size="small"
      />
    </Card>
  );
}
