import dayjs, { type Dayjs } from "dayjs";
import { DATE_FORMATS, EMPTY_VALUE } from "../constants/formatting";

/** One formatter for display dates and local calendar dates sent to the API. */
export function formatDate(
  value: string | Date | Dayjs | null | undefined,
  format: keyof typeof DATE_FORMATS = "date",
): string {
  if (value == null || value === "") return EMPTY_VALUE;
  const date = dayjs(value);
  return date.isValid() ? date.format(DATE_FORMATS[format]) : EMPTY_VALUE;
}

export function formatDateTime(value: string | Date | Dayjs | null | undefined): string {
  return formatDate(value, "dateTime");
}
