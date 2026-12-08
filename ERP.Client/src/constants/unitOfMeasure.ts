export const UnitOfMeasure = {
  Kilogram: 1,
  Piece: 2
} as const;

export type UnitOfMeasure =
  (typeof UnitOfMeasure)[keyof typeof UnitOfMeasure];
