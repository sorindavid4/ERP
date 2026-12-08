import { SearchOutlined } from "@ant-design/icons";
import {
  Input,
  Spin,
  Typography,
} from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { matchesSearch } from "../../../utils/searchUtils";
import type { ShipmentListProps } from "../types/ShipmentList.types";

import ShipmentListItem from "../components/ShipmentListItem";

const { Text } = Typography;

function ShipmentList({
  shipments,
  selectedShipmentId,
  onSelect,
  loading = false,
}: ShipmentListProps) {
  const { t } = useTranslation("shipments");
  const [search, setSearch] = useState("");

  const filteredShipments = useMemo(() => {
    return shipments.filter(shipment => matchesSearch(search, [
      shipment.lotNumber, shipment.driverName, shipment.vehicleRegistrationNumber, shipment.documentNumber,
    ]));
  }, [shipments, search]);

  if (loading) {
    return <Spin />;
  }

  return (
    <div>
      <Input
        placeholder={t("list.searchPlaceholder")}
        prefix={<SearchOutlined />}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        style={{ marginBottom: 16 }}
        allowClear
      />

      <Text type="secondary">
        {t("list.shipmentCount", {
          count: filteredShipments.length,
        })}
      </Text>

      <div style={{ marginTop: 12 }}>
        {filteredShipments.map((shipment) => (
          <ShipmentListItem
            key={shipment.id}
            shipment={shipment}
            selected={shipment.id === selectedShipmentId}
            onClick={() => onSelect(shipment)}
          />
        ))}

        {filteredShipments.length === 0 && (
          <Text type="secondary">
            {t("list.empty")}
          </Text>
        )}
      </div>
    </div>
  );
}

export default ShipmentList;
