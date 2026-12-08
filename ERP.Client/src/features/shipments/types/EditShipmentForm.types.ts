import type { FormInstance } from "antd";
import type { EditShipmentFormValues, Shipment } from "./shipment.types";

export interface EditShipmentFormProps {
  form: FormInstance<EditShipmentFormValues>;
  shipment: Shipment;
}
