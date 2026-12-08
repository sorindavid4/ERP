import {
  DeleteOutlined,
  EditOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Descriptions,
  Empty,
  Popconfirm,
  Space,
  Typography,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";
import { useTranslation } from "react-i18next";
import { formatCurrency, formatNumber } from "../../../utils/numberUtils";
import type { ShipmentDetailsProps } from "../types/ShipmentDetails.types";

import { formatDateTime } from "../../../utils/dateUtils";

const { Title } = Typography;

function ShipmentDetails({
  shipment,
  onDelete,
  onEdit,
  deleting = false,
}: ShipmentDetailsProps) {
  const { t } = useTranslation("shipments");
  const navigate = useNavigate();

  if (!shipment) {
    return (
      <Empty
        description={t("details.selectShipment")}
      />
    );
  }

  const handleDelete = async () => {
    try {
      await onDelete(shipment.id);
    } catch (error) {
      console.error(error);
      message.error(t("messages.deleteFailed"));
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            {shipment.lotNumber}
          </Title>

          <Typography.Text type="secondary">
            {t("details.shipment")}
          </Typography.Text>
        </div>

        <Space wrap>
          <Button type="primary" disabled={shipment.liveAnimalsCount <= 0} onClick={() => navigate(ROUTE_PATHS.slaughterShipment(shipment.id))}>{t("details.createSlaughter")}</Button>
          <Button
            icon={<EditOutlined />}
            onClick={() => onEdit(shipment)}
          >
            {t("details.edit")}
          </Button>

          <Popconfirm
            title={t("details.deleteTitle")}
            description={t("details.deleteConfirmation")}
            okText={t("details.delete")}
            cancelText={t("details.cancel")}
            okButtonProps={{ danger: true }}
            onConfirm={handleDelete}
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              loading={deleting}
            >
              {t("details.delete")}
            </Button>
          </Popconfirm>
        </Space>
      </div>

      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label={t("details.lotNumber")}>
            {shipment.lotNumber}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.pricePerKg")}>
            {formatCurrency(shipment.buyingPrice)}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.transportCost")}>
            {formatCurrency(shipment.cost)}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.otherCosts")}>
            {formatCurrency(shipment.otherCosts)}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.supplierName")}>
            {shipment.supplierName}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.arrivalDate")}>
            {formatDateTime(shipment.arrivalDate)}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.driver")}>
            {shipment.driverName}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.vehicle")}>
            {shipment.vehicleRegistrationNumber || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.document")}>
            {shipment.documentNumber || "-"}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.animals")}>
            {shipment.animalsCount}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.slaughteredAnimals")}>
            {shipment.slaughteredAnimalsCount}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.liveAnimals")}>
            {shipment.liveAnimalsCount}
          </Descriptions.Item>

          <Descriptions.Item label={t("details.totalLiveWeight")}>
            {formatNumber(shipment.animalsLiveWeight)}{" "}
            {t("units.kg")}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}

export default ShipmentDetails;
