import { useTranslation } from "react-i18next";
import { DATE_FORMATS, DECIMAL_PRECISION } from "../../../constants/formatting";
import { SLAUGHTER_COST_FIELDS } from "../constants/slaughter";
import SlaughterShipmentCard from "./SlaughterShipmentCard";

import {
  PlusOutlined
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  InputNumber,
  Row,
  Space,
  Typography
} from "antd";

import type { SlaughterShipmentsStepProps } from "../types/slaughterSteps.types";

const { Title, Text } = Typography;

export default function SlaughterShipmentsStep({ form, shipments, isLoadingShipments }: SlaughterShipmentsStepProps) {
  const { t } = useTranslation("slaughter");
  const selectedShipments = Form.useWatch("shipments", form) ?? [];
  const selectedShipmentIds = selectedShipments.map(item => item?.shipmentId).filter((id): id is string => Boolean(id));
  return (
    <Card title={t("shipments.title")}>
      <Form.Item
        label={t("fields.slaughterDate")}
        name="slaughterDate"
        rules={[
          {
            required: true,
            message: t("validation.dateRequired"),
          },
        ]}
      >
        <DatePicker
          showTime
          format={DATE_FORMATS.dateTime}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Row gutter={16}>
        {SLAUGHTER_COST_FIELDS.map(field => (
          <Col xs={24} md={12} key={field.name}>
            <Form.Item
              label={t(field.labelKey)}
              name={field.name}
              rules={[
                { required: true, message: t(field.requiredKey) },
                { type: "number", min: 0, message: t("validation.costMin") },
              ]}
            >
              <InputNumber
                min={0}
                precision={DECIMAL_PRECISION}
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>
        ))}
      </Row>

      <Title level={4}>{t("shipments.heading")}
      </Title>
      <Text type="secondary">
        {t("shipments.description")}
      </Text>

      <Form.List
        name="shipments"
        rules={[
          {
            validator: async (_, value) => {
              if (!value?.length) {
                throw new Error(
                  t("validation.shipmentsRequired"),
                );
              }

              const ids = value
                .map(
                  (item: { shipmentId?: string }) =>
                    item?.shipmentId,
                )
                .filter(Boolean);

              if (new Set(ids).size !== ids.length) {
                throw new Error(
                  t("validation.uniqueShipments"),
                );
              }
            },
          },
        ]}
      >
        {(fields, { add, remove }, { errors }) => (
          <Space
            direction="vertical"
            size="middle"
            style={{ width: "100%", marginTop: 16 }}
          >
            {fields.map((field) => (
              <SlaughterShipmentCard
                key={field.key}
                shipmentId={selectedShipments[field.name]?.shipmentId}
                field={field}
                shipments={shipments}
                isLoadingShipments={isLoadingShipments}
                selectedShipmentIds={selectedShipmentIds}
                removable={fields.length > 1}
                onRemove={() => remove(field.name)}
              />
            ))}

            <Form.ErrorList errors={errors} />

            <Button
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={() =>
                add({
                  shipmentId: undefined,
                  animalsCount: 1,
                  liveWeight: undefined,
                })
              }
            >
              {t("shipments.add")}
            </Button>
          </Space>
        )}
      </Form.List>
    </Card>
  );
}
