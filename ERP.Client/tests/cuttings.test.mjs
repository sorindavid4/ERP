import "./register-typescript.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import dayjs from "dayjs";

const { UnitOfMeasure } = await import("../src/constants/unitOfMeasure.ts");
const { createCuttingFormValues, getCuttingTotals, hasCuttingOutput, synchronizeCuttingOutputs, toCreateCuttingRequest } = await import("../src/features/cuttings/utils/cuttingFormUtils.ts");
const { toValidationFieldPath, applyBackendValidationErrors } = await import("../src/utils/validationUtils.ts");
const products = [
  { id: "kg", unitOfMeasure: UnitOfMeasure.Kilogram, isActive: true },
  { id: "piece", unitOfMeasure: UnitOfMeasure.Piece, isActive: true },
];

test("all active products are preloaded and existing quantities survive product refreshes", () => {
  const current = [{ productId: "piece", quantity: 3, weight: 12 }];
  const rows = synchronizeCuttingOutputs([...products, { id: "inactive", isActive: false, unitOfMeasure: UnitOfMeasure.Kilogram }], current);
  assert.deepEqual(rows, [{ productId: "kg" }, { productId: "piece", quantity: 3, weight: 12 }]);
  assert.deepEqual(synchronizeCuttingOutputs([...products].reverse(), rows), [current[0], { productId: "kg" }]);
});

test("unused product rows are excluded from the request while incomplete piece rows remain subject to validation", () => {
  assert.equal(hasCuttingOutput({ productId: "kg", quantity: 0 }), false);
  assert.equal(hasCuttingOutput({ productId: "piece", quantity: null, weight: 0 }), false);
  assert.equal(hasCuttingOutput({ productId: "piece", weight: 2 }), true);
  assert.equal(hasCuttingOutput({ productId: "kg", quantity: -1 }), true);
  const values = { ...createCuttingFormValues(), outputs: [{ productId: "kg", quantity: 0 }, { productId: "piece", quantity: 3, weight: 12 }] };
  assert.deepEqual(toCreateCuttingRequest(values, products).outputs, [{ productId: "piece", quantity: 3, weight: 12 }]);
  assert.deepEqual(getCuttingTotals(values, products), { consumed: 0, obtained: 12, difference: -12 });
  assert.deepEqual(toCreateCuttingRequest({ ...values, outputs: synchronizeCuttingOutputs(products) }, products).outputs, []);
});

test("cutting totals count piece weight and kg quantity across different carcasses", () => {
  const values = {
    carcasses: [{ carcassId: "first", weight: 40 }, { carcassId: "second", weight: 10.125 }],
    outputs: [{ productId: "kg", quantity: 25, weight: 999 }, { productId: "piece", quantity: 4, weight: 20.125 }],
  };
  assert.deepEqual(getCuttingTotals(values, products), { consumed: 50.125, obtained: 45.125, difference: 5 });
});

test("cutting balance compares exact grams, including zero loss and excess output", () => {
  const carcasses = [{ weight: 0.3 }];
  const outputs = [{ productId: "kg", quantity: 0.1 }, { productId: "piece", quantity: 1, weight: 0.2 }];
  assert.equal(getCuttingTotals({ carcasses, outputs }, products).difference, 0);
  assert.equal(getCuttingTotals({ carcasses, outputs: [{ productId: "kg", quantity: 0.301 }] }, products).difference, -0.001);
  assert.deepEqual(getCuttingTotals({ carcasses: [{}], outputs: [{}] }, products), { consumed: 0, obtained: 0, difference: 0 });
});

test("POST cutting contract sends partial carcass weights, null kg weight and required piece weight", () => {
  const date = dayjs("2026-10-17T12:00:00Z");
  assert.deepEqual(toCreateCuttingRequest({
    cuttingDate: date,
    notes: "  Observații  ",
    carcasses: [{ carcassId: "carcass-a", weight: 40 }, { carcassId: "carcass-b", weight: 2.125 }],
    outputs: [{ productId: "kg", quantity: 25, weight: 10 }, { productId: "piece", quantity: 3, weight: 12.125 }],
  }, products), {
    cuttingDate: date.toISOString(), notes: "Observații",
    carcasses: [{ carcassId: "carcass-a", weight: 40 }, { carcassId: "carcass-b", weight: 2.125 }],
    outputs: [{ productId: "kg", quantity: 25, weight: null }, { productId: "piece", quantity: 3, weight: 12.125 }],
  });
  assert.equal(toCreateCuttingRequest(createCuttingFormValues(), products).notes, null);
});

test("new cutting forms do not share rows or notes", () => {
  const first = createCuttingFormValues();
  const second = createCuttingFormValues();
  first.carcasses.push({ carcassId: "first", weight: 10 });
  first.outputs.push({ productId: "kg", quantity: 5 });
  first.notes = "Changed";
  assert.deepEqual(second.carcasses, []);
  assert.deepEqual(second.outputs, []);
  assert.equal(second.notes, "");
});

test("FluentValidation indexed field names are mapped to the correct Ant Design rows", () => {
  assert.deepEqual(toValidationFieldPath("Carcasses[1].Weight"), ["carcasses", 1, "weight"]);
  assert.deepEqual(toValidationFieldPath("Outputs[0].ProductId"), ["outputs", 0, "productId"]);
  assert.deepEqual(toValidationFieldPath("Notes"), ["notes"]);
  let fields;
  const form = { setFields: value => { fields = value; } };
  assert.equal(applyBackendValidationErrors(form, { data: { errors: { "Outputs[1].Weight": ["Required"], Notes: ["Too long"] } } }), true);
  assert.deepEqual(fields, [{ name: ["outputs", 1, "weight"], errors: ["Required"] }, { name: ["notes"], errors: ["Too long"] }]);
  assert.equal(applyBackendValidationErrors(form, { data: { message: "Unavailable" } }), false);
});
