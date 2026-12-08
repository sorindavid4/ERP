import { formatDateTime } from "../../../utils/dateUtils";
import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import type { SlaughterDetailsDrawerProps } from "../types/SlaughterDetailsDrawer.types";

import { Button, Descriptions, Drawer, Spin, Tabs, Typography } from "antd";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import { useTranslation } from "react-i18next";

import SlaughterCostReport from "./SlaughterCostReport";
import SlaughterWeightBreakdown from "./SlaughterWeightBreakdown";

import type {
  SlaughterWeightBreakdownData
} from "../types/slaughterReport.types";

const { Text } = Typography;

export default function SlaughterDetailsDrawer({
  open,
  loading = false,
  data,
  onClose,
}: SlaughterDetailsDrawerProps) {
  const { t } = useTranslation("reports");
  const navigate = useNavigate();

  const weightData: SlaughterWeightBreakdownData | undefined =
    data
      ? {
        liveWeight: data.liveWeight,
        carcassWeight: data.carcassWeight,
        headWeight: data.headWeight,
        legsWeight: data.legsWeight,
        jowlWeight: data.jowlWeight,
        organsWeight: data.organsWeight,
        totalRecoveredWeight: data.totalRecoveredWeight,
        unaccountedWeight: data.unaccountedWeight,
        carcassYieldPercentage: data.carcassYieldPercentage,
        totalRecoveryPercentage: data.totalRecoveryPercentage,
      }
      : undefined;

  return (
    <Drawer
      title={t("details.title")}
      open={open}
      onClose={onClose}
      width={850}
      extra={data && !loading ? <Button type="primary" onClick={() => navigate(ROUTE_PATHS.cutSlaughter(data.slaughterId))}>{t("details.createCutting")}</Button> : undefined}
      destroyOnHidden
    >
      {loading ? (
        <div style={{ textAlign: "center", padding: 48 }}>
          <Spin size="large" />
        </div>
      ) : !data || !weightData ? (
        <Text type="secondary">
          {t("details.empty")}
        </Text>
      ) : (
        <>
          <Descriptions
            title={t("details.generalInformation")}
            bordered
            size="small"
            column={{ xs: 1, sm: 2 }}
          >
            <Descriptions.Item label={t("details.slaughterDate")}>
              {formatDateTime(data.slaughterDate)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.animals")}>
              {data.animalsCount}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.carcasses")}>
              {data.carcassesCount}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.liveWeight")}>
              {formatNumber(data.liveWeight)}{" "}
              {t("units.kg")}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.rawMaterialCost")}>
              {formatCurrency(data.acquisitionCost)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.dsvCost")}>
              {formatCurrency(data.dsvCost)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.salariesCost")}>
              {formatCurrency(data.salariesCost)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.totalCost")}>
              <strong>{formatCurrency(data.totalCost)}</strong>
            </Descriptions.Item>

            <Descriptions.Item label={t("details.carcassPrice")}>
              {data.carcassPrice == null ? "—" : formatCurrency(data.carcassPrice)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.averageCostPerLiveKg")}>
              {formatCurrency(data.averageCostPerLiveKg)}
            </Descriptions.Item>

            <Descriptions.Item label={t("details.averageCostPerCarcassKg")}>
              {formatCurrency(data.averageCostPerCarcassKg)}
            </Descriptions.Item>
          </Descriptions>

          <Tabs
            style={{ marginTop: 24 }}
            items={[
              {
                key: "weights",
                label: t("details.weightsAndYield"),
                children: (
                  <SlaughterWeightBreakdown data={weightData} />
                ),
              },
              {
                key: "costs",
                label: t("details.costsByShipment"),
                children: (
                  <SlaughterCostReport
                    shipments={data.shipments}
                  />
                ),
              },
            ]}
          />
        </>
      )}
    </Drawer>
  );
}
