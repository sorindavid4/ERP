import { sumBy } from "../../../utils/collectionUtils";
import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import type { SlaughterCostReportProps } from "../types/SlaughterCostReport.types";

import type { TableColumnsType } from "antd";
import { Card, Col, Row, Statistic, Table } from "antd";
import { useTranslation } from "react-i18next";
import type { SlaughterShipmentCost } from "../types/slaughterReport.types";

export default function SlaughterCostReport({
  shipments,
  loading = false,
}: SlaughterCostReportProps) {
  const { t } = useTranslation("reports");

  const totalAnimals = sumBy(shipments, item => item.animalsCount);

  const totalLiveWeight = sumBy(shipments, item => item.liveWeight);

  const totalCost = sumBy(shipments, item => item.acquisitionCost);

  const averagePricePerKg =
    totalLiveWeight > 0 ? totalCost / totalLiveWeight : 0;

  const columns: TableColumnsType<SlaughterShipmentCost> = [
    {
      title: t("costs.supplier"),
      dataIndex: "supplierName",
      key: "supplierName",
    },
    {
      title: t("costs.animals"),
      dataIndex: "animalsCount",
      key: "animalsCount",
      align: "right",
    },
    {
      title: t("costs.liveWeight"),
      dataIndex: "liveWeight",
      key: "liveWeight",
      align: "right",
      render: (value: number) =>
        `${formatNumber(value)} ${t("units.kg")}`,
    },
    {
      title: t("costs.purchasePricePerKg"),
      dataIndex: "buyingPrice",
      key: "buyingPrice",
      align: "right",
      render: (value: number) =>
        formatCurrency(value),
    },
    {
      title: t("costs.rawMaterialCost"),
      dataIndex: "acquisitionCost",
      key: "acquisitionCost",
      align: "right",
      render: (value: number) =>
        formatCurrency(value),
    },
  ];

  return (
    <Card title={t("costs.title")} loading={loading}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Statistic
            title={t("costs.allocatedLiveWeight")}
            value={totalLiveWeight}
            suffix={t("units.kg")}
            formatter={(value) =>
              formatNumber(Number(value))
            }
          />
        </Col>

        <Col xs={24} sm={8}>
          <Statistic
            title={t("costs.totalCost")}
            value={totalCost}
            formatter={(value) =>
              formatCurrency(Number(value))
            }
          />
        </Col>

        <Col xs={24} sm={8}>
          <Statistic
            title={t("costs.averageCostPerLiveKg")}
            value={averagePricePerKg}
            formatter={(value) =>
              formatCurrency(Number(value))
            }
          />
        </Col>
      </Row>

      <Table<SlaughterShipmentCost>
        style={{ marginTop: 24 }}
        rowKey="shipmentId"
        columns={columns}
        dataSource={shipments}
        pagination={false}
        size="middle"
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0}>
              <strong>{t("costs.total")}
              </strong>
            </Table.Summary.Cell>

            <Table.Summary.Cell index={1} align="right">
              <strong>{totalAnimals}</strong>
            </Table.Summary.Cell>

            <Table.Summary.Cell index={2} align="right">
              <strong>
                {formatNumber(totalLiveWeight)}{" "}
                {t("units.kg")}
              </strong>
            </Table.Summary.Cell>

            <Table.Summary.Cell index={3} align="right">
              —
            </Table.Summary.Cell>

            <Table.Summary.Cell index={4} align="right">
              <strong>{formatCurrency(totalCost)}</strong>
            </Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />
    </Card>
  );
}
