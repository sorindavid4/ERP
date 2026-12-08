import type { CreateProductRequest, Product } from "./products.types";

export interface ProductFormModalProps {
  open: boolean;
  product: Product | null;
  confirmLoading: boolean;
  onCancel: () => void;
  onSubmit: (values: CreateProductRequest) => Promise<void>;
}
