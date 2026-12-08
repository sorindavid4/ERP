import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import PhoneNumberInput from "../../../components/common/PhoneNumberInput";
import type { SupplierFormProps } from "../types/SupplierForm.types";

function SupplierForm({ form }: SupplierFormProps) {
  const { t } = useTranslation("suppliers");
  return (
    <Form
      form={form}
      layout="vertical"
      style={{ marginTop: 24 }}
    >
      <Form.Item
        label={t("fields.name")}
        name="name"
        rules={[
          {
            required: true,
            message: t("validation.nameRequired"),
          },
          {
            max: 200,
            message: t("validation.nameMaxLength"),
          },
        ]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("form.taxIdentificationNumber")}
        name="taxIdentificationNumber"
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("fields.registrationNumber")}
        name="registrationNumber"
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("fields.address")}
        name="address"
      >
        <Input.TextArea rows={3} />
      </Form.Item>

      <Form.Item
        label={t("fields.phoneNumber")}
        name="phoneNumber"
      >
        <PhoneNumberInput />
      </Form.Item>
    </Form>
  );
}

export default SupplierForm;
