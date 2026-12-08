import dayjs from "dayjs";
import { UnitOfMeasure } from "../../../constants/unitOfMeasure";
import type { Product } from "../../products/types/products.types";
import type { CuttingFormValues, CuttingOutputInput, CreateCuttingRequest } from "../types/cutting.types";

export function hasCuttingOutput(item: CuttingOutputInput): boolean {
  return (item.quantity ?? 0) !== 0 || (item.weight ?? 0) !== 0;
}

export function synchronizeCuttingOutputs(products: Product[], current: CuttingOutputInput[] = []): CuttingOutputInput[] {
  return products.filter(product => product.isActive && [UnitOfMeasure.Kilogram, UnitOfMeasure.Piece].includes(product.unitOfMeasure))
    .map(product => current.find(item => item.productId === product.id) ?? { productId: product.id });
}

export function createCuttingFormValues(): CuttingFormValues {
  return { cuttingDate: dayjs(), notes: "", carcasses: [], outputs: [] };
}

// Integer grams avoid floating point errors when comparing three-decimal weights.
export function getCuttingTotals(values: Pick<CuttingFormValues, "carcasses" | "outputs">, products: Product[]) {
  const consumedGrams = (values.carcasses ?? []).reduce((total, item) => total + Math.round((item.weight ?? 0) * 1000), 0);
  const obtainedGrams = (values.outputs ?? []).reduce((total, item) => {
    const product = products.find(product => product.id === item.productId);
    const weight = product?.unitOfMeasure === UnitOfMeasure.Kilogram ? item.quantity : item.weight;
    return total + Math.round((weight ?? 0) * 1000);
  }, 0);
  return { consumed: consumedGrams / 1000, obtained: obtainedGrams / 1000, difference: (consumedGrams - obtainedGrams) / 1000 };
}

export function toCreateCuttingRequest(values: CuttingFormValues, products: Product[]): CreateCuttingRequest {
  return {
    cuttingDate: values.cuttingDate.toISOString(),
    notes: values.notes?.trim() || null,
    carcasses: values.carcasses.map(item => ({ carcassId: item.carcassId!, weight: item.weight! })),
    outputs: values.outputs.filter(hasCuttingOutput).map(item => ({
      productId: item.productId!,
      quantity: item.quantity!,
      weight: products.find(product => product.id === item.productId)?.unitOfMeasure === UnitOfMeasure.Piece ? item.weight! : null,
    })),
  };
}
