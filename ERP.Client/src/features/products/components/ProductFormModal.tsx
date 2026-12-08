import { PRODUCT_FIELD_LIMITS } from "../constants/products";
import type { ProductFormModalProps } from "../types/ProductFormModal.types";

import { Form, Input, InputNumber, Modal, Select } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { UnitOfMeasure } from "../../../constants/unitOfMeasure";
import { DECIMAL_PRECISION } from "../../../constants/formatting";
import type { CreateProductRequest } from "../types/products.types";

export default function ProductFormModal({
  open,
  product,
  confirmLoading,
  onCancel,
  onSubmit,
}: ProductFormModalProps) {
  const { t } = useTranslation("products");

  const [form] = Form.useForm<CreateProductRequest>();

  const unitOptions = [
    {
      value: UnitOfMeasure.Kilogram,
      label: t("units.kilogram"),
    },
    {
      value: UnitOfMeasure.Piece,
      label: t("units.piece"),
    },
  ];

  useEffect(() => {
    if (!open) {
      form.resetFields();
      return;
    }

    if (product) {
      form.setFieldsValue({
        code: product.code,
        name: product.name,
        price: product.price,
        description: product.description ?? "",
        unitOfMeasure: product.unitOfMeasure,
      });
    } else {
      form.resetFields();
    }
  }, [open, product, form]);

  const handleFinish = async (values: CreateProductRequest) => {
    await onSubmit({
      code: values.code.trim(),
      name: values.name.trim(),
      price: values.price,
      description: values.description?.trim() || null,
      unitOfMeasure: values.unitOfMeasure,
    });
  };

  return (
    <Modal
      title={
        product
          ? t("form.editTitle")
          : t("form.createTitle")
      }
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={
        product
          ? t("form.save")
          : t("form.create")
      }
      cancelText={t("form.cancel")}
      confirmLoading={confirmLoading}
      destroyOnHidden
      maskClosable={!confirmLoading}
      closable={!confirmLoading}
      cancelButtonProps={{ disabled: confirmLoading }}
    >
      <Form<CreateProductRequest>
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        disabled={confirmLoading}
        requiredMark
      >
        <Form.Item
          label={t("form.code")}
          name="code"
          rules={[
            {
              required: true,
              message: t("form.codeRequired"),
            },
            {
              max: PRODUCT_FIELD_LIMITS.code,
              message: t("form.codeMaxLength"),
            },
            {
              whitespace: true,
              message: t("form.codeWhitespace"),
            },
          ]}
        >
          <Input
            placeholder={t("form.codePlaceholder")}
            maxLength={PRODUCT_FIELD_LIMITS.code}
          />
        </Form.Item>

        <Form.Item
          label={t("form.name")}
          name="name"
          rules={[
            {
              required: true,
              message: t("form.nameRequired"),
            },
            {
              max: PRODUCT_FIELD_LIMITS.name,
              message: t("form.nameMaxLength"),
            },
            {
              whitespace: true,
              message: t("form.nameWhitespace"),
            },
          ]}
        >
          <Input
            placeholder={t("form.namePlaceholder")}
            maxLength={PRODUCT_FIELD_LIMITS.name}
          />
        </Form.Item>

        <Form.Item
          label={t("form.price")}
          name="price"
          rules={[
            { required: true, message: t("form.priceRequired") },
            { type: "number", min: 0, message: t("form.priceMin") },
          ]}
        >
          <InputNumber
            min={0}
            precision={DECIMAL_PRECISION}
            decimalSeparator=","
            step={0.01}
            style={{ width: "100%" }}
          />
        </Form.Item>

        <Form.Item
          label={t("form.description")}
          name="description"
          rules={[
            {
              max: PRODUCT_FIELD_LIMITS.description,
              message: t("form.descriptionMaxLength"),
            },
          ]}
        >
          <Input.TextArea
            rows={3}
            maxLength={PRODUCT_FIELD_LIMITS.description}
            showCount
            placeholder={t("form.descriptionPlaceholder")}
          />
        </Form.Item>

        <Form.Item
          label={t("form.unitOfMeasure")}
          name="unitOfMeasure"
          rules={[
            {
              required: true,
              message: t("form.unitRequired"),
            },
          ]}
        >
          <Select
            placeholder={t("form.unitPlaceholder")}
            options={unitOptions}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
