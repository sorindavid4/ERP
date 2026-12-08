import dayjs from "dayjs";
import type { SlaughterFormValues } from "../types/CreateSlaughterPage.types";

/** A factory keeps each form initialization independent and its date current. */
export function createSlaughterFormValues(): SlaughterFormValues {
  return {
    slaughterDate: dayjs(),
    dsvCost: 0,
    salariesCost: 0,
    shipments: [{ shipmentId: undefined, animalsCount: 1, liveWeight: undefined }],
    carcasses: [{ weight: undefined }],
  };
}
