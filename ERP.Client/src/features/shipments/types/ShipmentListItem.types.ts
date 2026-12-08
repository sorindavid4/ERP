import type { Shipment } from "./shipment.types";

export interface ShipmentListItemProps {
  shipment: Shipment;
  selected: boolean;
  onClick: () => void;
}
