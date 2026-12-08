import {
  Alert,
  Card,
  Col,
  Descriptions,
  Row,
  Typography
} from "antd";
import { useTranslation } from "react-i18next";

import { sumBy } from "../../../utils/collectionUtils";
import { formatDateTime } from "../../../utils/dateUtils";
import { formatCurrency, formatNumber as formatWeight } from "../../../utils/numberUtils";
import type { SlaughterReviewStepProps } from "../types/slaughterSteps.types";

const { Title, Text } = Typography;

export default function SlaughterReviewStep({ reviewValues, shipments }: SlaughterReviewStepProps) {
  const { t } = useTranslation("slaughter");
  const reviewShipments = reviewValues?.shipments ?? [];
  const reviewCarcasses = reviewValues?.carcasses ?? [];
  const reviewTotalAnimals = sumBy(reviewShipments, item => item?.animalsCount);
  const reviewTotalLiveWeight = sumBy(reviewShipments, item => item?.liveWeight);
  const reviewTotalCarcassWeight = sumBy(reviewCarcasses, item => item?.weight);
  const getShipment = (id?: string) => shipments.find(shipment => shipment.id === id);
  return (
    <Card title={t("review.title")}>
      <Descriptions
        bordered
        column={{ xs: 1, sm: 2 }}
        style={{ marginBottom: 24 }}
      >
        <Descriptions.Item label={t("fields.slaughterDate")}>
          {formatDateTime(reviewValues?.slaughterDate)}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.shipmentsCount")}>
          {reviewShipments.length}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.animalsCount")}>
          {reviewTotalAnimals}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.totalLiveWeight")}>
          {formatWeight(reviewTotalLiveWeight)}{" "}{t("units.kg")}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.carcassesCount")}>
          {reviewCarcasses.length}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.totalCarcassWeight")}>
          {formatWeight(reviewTotalCarcassWeight)}{" "}{t("units.kg")}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.dsvCost")}>
          {formatCurrency(reviewValues?.dsvCost ?? 0)}
        </Descriptions.Item>
        <Descriptions.Item label={t("fields.salariesCost")}>
          {formatCurrency(reviewValues?.salariesCost ?? 0)}
        </Descriptions.Item>
      </Descriptions>

      <Title level={4}>{t("review.shipments")}
      </Title>

      {reviewShipments.map((item, index) => {
        const shipment = getShipment(item?.shipmentId);

        return (
          <Card
            key={`${item?.shipmentId ?? "shipment"}-${index}`}
            size="small"
            style={{ marginBottom: 8 }}
          >
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Text strong>
                  {shipment?.lotNumber ?? t("shipments.fallback")}
                </Text>
                <div>
                  <Text type="secondary">
                    {shipment?.supplierName ?? "-"}
                  </Text>
                </div>
              </Col>
              <Col xs={12} md={6}>
                <Text type="secondary">{t("fields.animals")}
                </Text>
                <div>{item?.animalsCount ?? 0}</div>
              </Col>
              <Col xs={12} md={6}>
                <Text type="secondary">{t("fields.liveWeight")}
                </Text>
                <div>
                  {formatWeight(item?.liveWeight ?? 0)}{" "}{t("units.kg")}
                </div>
              </Col>
            </Row>
          </Card>
        );
      })}

      <Title level={4} style={{ marginTop: 24 }}>
        {t("review.carcasses")}
      </Title>

      {reviewCarcasses.map((carcass, index) => (
        <Card
          key={index}
          size="small"
          style={{ marginBottom: 8 }}
        >
          <Row justify="space-between" align="middle">
            <Text>{t("carcasses.cardTitle", { number: index + 1 })}
            </Text>
            <Text strong>
              {formatWeight(carcass?.weight ?? 0)}{" "}{t("units.kg")}
            </Text>
            <Text>{t("carcassFields.price")}: {formatWeight(carcass?.price ?? 0)}</Text>
          </Row>
        </Card>
      ))}

      <Alert
        type="warning"
        showIcon
        message={t("review.warning")}
        description={t("review.warningDescription")}
        style={{ marginTop: 24 }}
      />
    </Card>
  );
}
