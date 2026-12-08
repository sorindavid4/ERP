import type { FormInstance } from "antd";
import type { CreateSupplierRequest } from "./supplier.types";

export interface SupplierFormProps {
  form: FormInstance<CreateSupplierRequest>;
}
