export const SLAUGHTER_STEPS = [
  { titleKey: "steps.animals" },
  { titleKey: "steps.carcasses" },
  { titleKey: "steps.review" },
];

export const SLAUGHTER_COST_FIELDS = [
  { name: "dsvCost", labelKey: "fields.dsvCost", requiredKey: "validation.dsvCostRequired" },
  { name: "salariesCost", labelKey: "fields.salariesCost", requiredKey: "validation.salariesCostRequired" },
] as const;

export const CARCASS_WEIGHT_FIELDS = [
  { name: "weight", labelKey: "carcassFields.weight", messageKey: "validation.carcassWeightRequired", min: 0.01 },
  { name: "headWeight", labelKey: "carcassFields.headWeight", messageKey: "validation.headWeightRequired", min: undefined },
  { name: "legsWeight", labelKey: "carcassFields.legsWeight", messageKey: "validation.legsWeightRequired", min: undefined },
  { name: "jowlWeight", labelKey: "carcassFields.jowlWeight", messageKey: "validation.jowlWeightRequired", min: undefined },
  { name: "organsWeight", labelKey: "carcassFields.organsWeight", messageKey: "validation.organsWeightRequired", min: undefined },
] as const;
