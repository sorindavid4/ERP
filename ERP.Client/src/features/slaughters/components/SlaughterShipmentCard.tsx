import { useTranslation } from "react-i18next";
import { DECIMAL_PRECISION } from "../../../constants/formatting";

import {
  DeleteOutlined
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Col,
  Form,
  InputNumber,
  Row,
  Select
} from "antd";

import type { SlaughterShipmentCardProps } from "../types/slaughterSteps.types";

export default function SlaughterShipmentCard({ shipmentId, field, shipments, isLoadingShipments, selectedShipmentIds, removable, onRemove }: SlaughterShipmentCardProps) {
  const { t } = useTranslation("slaughter");
  const shipment = shipments.find(item => item.id === shipmentId);

  return (
    <Card
      size="small"
      title={shipment ? <div className="operation-item-title"><span>{shipment.lotNumber}</span><span>{shipment.supplierName}</span></div> : t("shipments.cardTitle", { number: field.name + 1 })}
      extra={
        <Button
          danger
          type="text"
          icon={<DeleteOutlined />}
          disabled={!removable}
          onClick={onRemove}
          aria-label={t("shipments.remove")}
        />
      }
    >
      <Form.Item
        label={t("shipments.selectLabel")}
        name={[field.name, "shipmentId"]}
        rules={[
          {
            required: true,
            message: t("validation.shipmentRequired"),
          },
        ]}
      >
        <Select
          showSearch
          loading={isLoadingShipments}
          placeholder={t("shipments.placeholder")}
          optionFilterProp="label"
          options={shipments.map((shipment) => ({
            value: shipment.id,
            label: t("shipments.option", { lotNumber: shipment.lotNumber, supplierName: shipment.supplierName, count: shipment.liveAnimalsCount }),
            disabled:
              shipment.liveAnimalsCount <= 0 ||
              (selectedShipmentIds.includes(
                shipment.id,
              ) &&
                shipmentId !== shipment.id),
          }))}
        />
      </Form.Item>

      {shipment ? (
        <Alert
          type="info"
          showIcon
          message={t("shipments.summary", { supplierName: shipment.supplierName, lotNumber: shipment.lotNumber })}
          description={t("shipments.availableAnimals", { count: shipment.liveAnimalsCount })}
          style={{ marginBottom: 16 }}
        />
      ) : null}

      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item
            label={t("fields.animalsCount")}
            name={[field.name, "animalsCount"]}
            rules={[
              {
                required: true,
                message: t("validation.animalsRequired"),
              },
              {
                type: "number",
                min: 1,
                max: shipment?.liveAnimalsCount,
                message:
                  t("validation.animalsRange"),
              },
              {
                validator: async (_, value) => {
                  if (
                    value != null &&
                    !Number.isInteger(value)
                  ) {
                    throw new Error(
                      t("validation.animalsInteger"),
                    );
                  }
                },
              },
            ]}
          >
            <InputNumber
              min={1}
              precision={0}
              style={{ width: "100%" }}
              placeholder={t("placeholders.animalsCount")}
            />
          </Form.Item>
        </Col>

        <Col xs={24} md={12}>
          <Form.Item
            label={t("fields.liveWeightKg")}
            name={[field.name, "liveWeight"]}
            rules={[
              {
                required: true,
                message: t("validation.liveWeightRequired"),
              },
              {
                type: "number",
                min: 0.01,
                message:
                  t("validation.weightPositive"),
              },
            ]}
          >
            <InputNumber
              min={0.01}
              precision={DECIMAL_PRECISION}
              style={{ width: "100%" }}
              placeholder={t("placeholders.liveWeight")}
            />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}
