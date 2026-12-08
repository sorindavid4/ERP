import { APP_CURRENCY, APP_LOCALE, DECIMAL_PRECISION, EMPTY_VALUE } from "../constants/formatting";

const decimalFormatter = new Intl.NumberFormat(APP_LOCALE, {
  minimumFractionDigits: DECIMAL_PRECISION,
  maximumFractionDigits: DECIMAL_PRECISION,
});
const currencyFormatter = new Intl.NumberFormat(APP_LOCALE, {
  style: "currency",
  currency: APP_CURRENCY,
  minimumFractionDigits: DECIMAL_PRECISION,
  maximumFractionDigits: DECIMAL_PRECISION,
});

/** Shared formatting for decimal values, weights, percentages and currency. */
export function formatNumber(value: number | null | undefined, style: "decimal" | "currency" = "decimal"): string {
  if (value == null || !Number.isFinite(value)) return EMPTY_VALUE;
  return (style === "currency" ? currencyFormatter : decimalFormatter).format(value);
}

export function formatCurrency(value: number | null | undefined): string {
  return formatNumber(value, "currency");
}

export function percentageOf(value: number, total: number): number {
  return total > 0 ? (value / total) * 100 : 0;
}
