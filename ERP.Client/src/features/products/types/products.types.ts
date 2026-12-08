import type { UnitOfMeasure } from "../../../constants/unitOfMeasure";

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  description?: string | null;
  unitOfMeasure: UnitOfMeasure;
  isActive: boolean;
}

export interface CreateProductRequest {
  code: string;
  name: string;
  price: number;
  description?: string | null;
  unitOfMeasure: UnitOfMeasure;
}

export interface UpdateProductRequest {
  code: string;
  name: string;
  price: number;
  description?: string | null;
  unitOfMeasure: UnitOfMeasure;
}
