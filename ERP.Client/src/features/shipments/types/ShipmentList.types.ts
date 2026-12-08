import type { Shipment } from "./shipment.types";

export interface ShipmentListProps {
  shipments: Shipment[];
  selectedShipmentId: string | null;
  onSelect: (shipment: Shipment) => void;
  loading?: boolean;
}
