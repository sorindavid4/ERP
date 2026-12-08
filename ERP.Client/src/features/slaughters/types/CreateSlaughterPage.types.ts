import type { Dayjs } from "dayjs";

export interface SlaughterFormValues {
  slaughterDate: Dayjs;
  dsvCost?: number;
  salariesCost?: number;
  shipments: {
    shipmentId?: string;
    animalsCount?: number;
    liveWeight?: number;
  }[];
  carcasses: {
    price?: number;
    weight?: number;
    headWeight?: number;
    jowlWeight?: number;
    organsWeight?: number;
    legsWeight?: number;
  }[];
}
