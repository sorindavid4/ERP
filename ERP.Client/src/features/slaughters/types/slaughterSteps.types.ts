import type { FormInstance } from "antd";
import type { FormListFieldData } from "antd/es/form";
import type { Shipment } from "../../shipments/types/shipment.types";
import type { SlaughterFormValues } from "./CreateSlaughterPage.types";

export interface SlaughterShipmentsStepProps {
  form: FormInstance<SlaughterFormValues>;
  shipments: Shipment[];
  isLoadingShipments: boolean;
}

export interface SlaughterCarcassesStepProps {
  form: FormInstance<SlaughterFormValues>;
}

export interface SlaughterReviewStepProps {
  reviewValues: SlaughterFormValues | null;
  shipments: Shipment[];
}

export interface SlaughterShipmentCardProps extends Omit<SlaughterShipmentsStepProps, "form"> {
  field: FormListFieldData;
  shipmentId?: string;
  selectedShipmentIds: string[];
  removable: boolean;
  onRemove: () => void;
}
