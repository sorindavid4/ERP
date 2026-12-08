import {
  DatePicker,
  Form,
  Input,
  InputNumber,
  Select,
} from "antd";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { DATE_FORMATS, DECIMAL_PRECISION } from "../../../constants/formatting";
import type { EditShipmentFormProps } from "../types/EditShipmentForm.types";

import { useGetSuppliersQuery } from "../../suppliers/suppliersApi";

function EditShipmentForm({
  form,
  shipment,
}: EditShipmentFormProps) {
  const { t } = useTranslation("shipments");

  const {
    data: suppliers = [],
    isLoading: suppliersLoading,
  } = useGetSuppliersQuery();

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={{
        supplierId: shipment.supplierId,
        arrivalDate: dayjs(shipment.arrivalDate),
        departureDate: shipment.departureDate
          ? dayjs(shipment.departureDate)
          : undefined,
        driverName: shipment.driverName,
        vehicleRegistrationNumber:
          shipment.vehicleRegistrationNumber,
        documentNumber: shipment.documentNumber,
        animalsLiveWeight: shipment.animalsLiveWeight,
        buyingPrice: shipment.buyingPrice,
        cost: shipment.cost,
        otherCosts: shipment.otherCosts,
      }}
    >
      <Form.Item
        label={t("form.supplier")}
        name="supplierId"
        rules={[
          {
            required: true,
            message: t("form.selectSupplierRequired"),
          },
        ]}
      >
        <Select
          placeholder={t("form.selectSupplier")}
          loading={suppliersLoading}
          showSearch
          optionFilterProp="label"
          options={suppliers.map((supplier) => ({
            value: supplier.id,
            label: supplier.name,
          }))}
        />
      </Form.Item>

      <Form.Item
        label={t("form.arrivalDate")}
        name="arrivalDate"
        rules={[
          {
            required: true,
            message: t("form.arrivalDateRequired"),
          },
        ]}
      >
        <DatePicker
          showTime
          format={DATE_FORMATS.dateTime}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item
        label={t("form.departureDate")}
        name="departureDate"
      >
        <DatePicker
          showTime
          format={DATE_FORMATS.dateTime}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item
        label={t("form.driverName")}
        name="driverName"
        rules={[
          {
            required: true,
            message: t("form.driverNameRequired"),
          },
        ]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("form.vehicleRegistrationNumber")}
        name="vehicleRegistrationNumber"
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("form.documentNumber")}
        name="documentNumber"
      >
        <Input />
      </Form.Item>

      <Form.Item
        label={t("form.animalsLiveWeight")}
        name="animalsLiveWeight"
        rules={[
          {
            required: true,
            message: t("form.liveWeightRequired"),
          },
          {
            type: "number",
            min: 0,
            message: t("form.liveWeightMin"),
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={DECIMAL_PRECISION}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item
        label={t("form.buyingPrice")}
        name="buyingPrice"
        rules={[
          {
            required: true,
            message: t("form.buyingPriceRequired"),
          },
          {
            type: "number",
            min: 0,
            message: t("form.buyingPriceMin"),
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={DECIMAL_PRECISION}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item
        label={t("form.transportCost")}
        name="cost"
        rules={[
          {
            required: true,
            message: t("form.transportCostRequired"),
          },
          {
            type: "number",
            min: 0,
            message: t("form.transportCostMin"),
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={DECIMAL_PRECISION}
          style={{ width: "100%" }}
        />
      </Form.Item>

      <Form.Item
        label={t("form.otherCosts")}
        name="otherCosts"
        rules={[
          {
            required: true,
            message: t("form.otherCostsRequired"),
          },
          {
            type: "number",
            min: 0,
            message: t("form.otherCostsMin"),
          },
        ]}
      >
        <InputNumber
          min={0}
          precision={DECIMAL_PRECISION}
          style={{ width: "100%" }}
        />
      </Form.Item>
    </Form>
  );
}

export default EditShipmentForm;
