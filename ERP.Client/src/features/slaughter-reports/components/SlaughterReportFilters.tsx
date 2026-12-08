import { DATE_FORMATS } from "../../../constants/formatting";
import { formatDate } from "../../../utils/dateUtils";
import type { SlaughterReportFiltersProps } from "../types/SlaughterReportFilters.types";

import { Button, DatePicker, Form, Select, Space } from "antd";
import type { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";

const { RangePicker } = DatePicker;

export default function SlaughterReportFilters({
  suppliers,
  loading = false,
  onApply,
  onReset,
}: SlaughterReportFiltersProps) {
  const { t } = useTranslation("reports");
  const [form] = Form.useForm();

  const handleFinish = (values: {
    period?: [Dayjs | null, Dayjs | null] | null;
    supplierId?: string;
  }) => {
    onApply({
      dateFrom: values.period?.[0] ? formatDate(values.period[0], "apiDate") : undefined,
      dateTo: values.period?.[1] ? formatDate(values.period[1], "apiDate") : undefined,
      supplierId: values.supplierId || undefined,
    });
  };

  const handleReset = () => {
    form.resetFields();
    onReset();
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
    >
      <Space align="end" wrap size="middle">
        <Form.Item
          label={t("filters.period")}
          name="period"
        >
          <RangePicker
            format={DATE_FORMATS.date}
            placeholder={[
              t("filters.startDate"),
              t("filters.endDate"),
            ]}
            allowClear
          />
        </Form.Item>

        <Form.Item
          label={t("filters.supplier")}
          name="supplierId"
        >
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={t("filters.allSuppliers")}
            style={{ width: 240 }}
            options={suppliers.map((supplier) => ({
              value: supplier.id,
              label: supplier.name,
            }))}
          />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
            >
              {t("filters.apply")}
            </Button>

            <Button onClick={handleReset}>
              {t("filters.reset")}
            </Button>
          </Space>
        </Form.Item>
      </Space>
    </Form>
  );
}
