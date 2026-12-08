import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import { formatDate } from "../../../utils/dateUtils";
import type { ShipmentListItemProps } from "../types/ShipmentListItem.types";

const { Text } = Typography;

function ShipmentListItem({
  shipment,
  selected,
  onClick,
}: ShipmentListItemProps) {
  const { t } = useTranslation("shipments");

  return (
    <button type="button" className="shipment-list-item" aria-pressed={selected} onClick={onClick}>
      <Text strong>{shipment.lotNumber}</Text>

      <div style={{ marginTop: 4 }}>
        <Text type="secondary">
          {t("list.animalsCount", {
            count: shipment.animalsCount,
          })}
        </Text>
      </div>

      <div>
        <Text type="secondary">
          {formatDate(shipment.arrivalDate)}
        </Text>
      </div>
    </button>
  );
}

export default ShipmentListItem;
