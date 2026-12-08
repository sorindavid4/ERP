import {
  DeleteOutlined,
  PlusOutlined
} from "@ant-design/icons";
import {
  Alert,
  Button,
  Card,
  Form,
  InputNumber,
  Space,
  Typography
} from "antd";
import { useTranslation } from "react-i18next";
import { DECIMAL_PRECISION } from "../../../constants/formatting";
import { CARCASS_WEIGHT_FIELDS } from "../constants/slaughter";

import { sumBy } from "../../../utils/collectionUtils";
import { formatNumber as formatWeight } from "../../../utils/numberUtils";
import type { SlaughterCarcassesStepProps } from "../types/slaughterSteps.types";

const { Title, Text } = Typography;

export default function SlaughterCarcassesStep({ form }: SlaughterCarcassesStepProps) {
  const { t } = useTranslation("slaughter");
  const carcasses = Form.useWatch("carcasses", form) ?? [];
  const totalCarcassWeight = sumBy(carcasses, item => item?.weight);
  return (
    <Card
      title={t("carcasses.title")}
      extra={
        <Text type="secondary">
          {t("carcasses.count", { count: carcasses.length })}
        </Text>
      }
    >
      <Alert
        type="info"
        showIcon
        message={t("carcasses.description")}
        style={{ marginBottom: 24 }}
      />

      <Form.List
        name="carcasses"
        rules={[
          {
            validator: async (_, value) => {
              if (!value?.length) {
                throw new Error(
                  t("validation.carcassesRequired"),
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
            style={{ width: "100%" }}
          >
            {fields.map((field, index) => (
              <Card
                key={field.key}
                size="small"
                title={<div className="operation-item-title"><span>{t("carcasses.cardTitle", { number: index + 1 })}</span><Text strong>{formatWeight(carcasses[index]?.weight ?? 0)} {t("units.kg")}</Text></div>}
                extra={
                  <Button
                    danger
                    type="text"
                    icon={<DeleteOutlined />}
                    disabled={fields.length === 1}
                    onClick={() => remove(field.name)}
                    aria-label={t("carcasses.remove")}
                  />
                }
              >
                <div className="carcass-fields">
                  <Form.Item
                    label={t("carcassFields.price")}
                    name={[field.name, "price"]}
                    rules={[
                      { required: true, message: t("validation.priceRequired") },
                      {
                        validator: (_, price: number | null | undefined) => price == null || (Number.isFinite(price) && price >= 0 && Math.abs(price * 100 - Math.round(price * 100)) < 1e-7)
                          ? Promise.resolve() : Promise.reject(new Error(t("validation.price"))),
                      },
                    ]}
                  >
                    <InputNumber min={0} step={0.01} decimalSeparator="," style={{ width: "100%" }} />
                  </Form.Item>
                  {CARCASS_WEIGHT_FIELDS.map(({ name, labelKey, messageKey, min }) => (
                    <Form.Item
                      key={name}
                      label={t(labelKey)}
                      name={[field.name, name]}
                      rules={[
                        { required: true, message: t(messageKey) },
                        ...(min == null ? [] : [{ type: "number" as const, min, message: t("validation.weightPositive") }]),
                      ]}
                    >
                      <InputNumber min={min} precision={DECIMAL_PRECISION} style={{ width: "100%" }} placeholder={t("placeholders.carcassWeight")} />
                    </Form.Item>
                  ))}
                </div>

              </Card>
            ))}

            <Form.ErrorList errors={errors} />

            <Button
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={() => add({ weight: undefined })}
            >
              {t("carcasses.add")}
            </Button>
          </Space>
        )}
      </Form.List>

      <Card size="small" style={{ marginTop: 24 }}>
        <Text type="secondary">
          {t("fields.totalCarcassWeight")}
        </Text>
        <Title level={3} style={{ margin: 0 }}>
          {formatWeight(totalCarcassWeight)}{" "}{t("units.kg")}
        </Title>
      </Card>
    </Card>
  );
}
