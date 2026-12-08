import type { Shipment } from "./shipment.types";

export interface ShipmentDetailsProps {
  shipment: Shipment | null;
  onDelete: (id: string) => Promise<void>;
  onEdit: (shipment: Shipment) => void;
  deleting?: boolean;
}
