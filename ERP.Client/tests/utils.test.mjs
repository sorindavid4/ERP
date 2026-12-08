import "./register-typescript.mjs";
import assert from "node:assert/strict";
import test from "node:test";

const { formatDate, formatDateTime } = await import("../src/utils/dateUtils.ts");
const { formatNumber, formatCurrency, percentageOf } = await import("../src/utils/numberUtils.ts");
const { matchesSearch } = await import("../src/utils/searchUtils.ts");
const { sumBy } = await import("../src/utils/collectionUtils.ts");
const { getApiErrorMessage } = await import("../src/utils/errorUtils.ts");
const { ROUTE_PATHS } = await import("../src/routes/routePaths.ts");
const { createSlaughterFormValues } = await import("../src/features/slaughters/utils/slaughterFormUtils.ts");

test("dates use one display format and handle missing or invalid values", () => {
  assert.equal(formatDate("2026-10-17"), "17.10.2026");
  assert.equal(formatDateTime("2026-10-17T09:05:00"), "17.10.2026 09:05");
  assert.equal(formatDate(new Date(2026, 9, 17, 9, 5), "apiDate"), "2026-10-17");
  for (const value of [null, undefined, "", "invalid-date", new Date(NaN)]) {
    assert.equal(formatDate(value), "-");
    assert.equal(formatDateTime(value), "-");
  }
});

test("API date filters preserve the selected local calendar day", () => {
  const localMidnight = new Date(2026, 2, 29, 0, 0);
  assert.equal(formatDate(localMidnight, "apiDate"), "2026-03-29");
});

test("decimals and currency share Romanian separators and two decimal places", () => {
  assert.equal(formatNumber(1234.5), "1.234,50");
  assert.equal(formatNumber(0), "0,00");
  assert.equal(formatNumber(-12.345), "-12,35");
  assert.equal(formatCurrency(1234.5), "1.234,50\u00a0RON");
  assert.equal(formatCurrency(12), formatNumber(12, "currency"));
  for (const value of [null, undefined, NaN, Infinity]) assert.equal(formatNumber(value), "-");
});

test("search handles casing, whitespace and missing optional fields", () => {
  assert.equal(matchesSearch("  ȘOFER  ", [null, undefined, "Șofer Popescu"]), true);
  assert.equal(matchesSearch("", []), true);
  assert.equal(matchesSearch("lot 12", ["Lot 123"]), true);
  assert.equal(matchesSearch("other", [null, "Lot 123"]), false);
});

test("totals treat unfinished form values as zero", () => {
  assert.equal(sumBy([{ weight: 10.5 }, {}, { weight: null }, { weight: 20 }], item => item.weight), 30.5);
  assert.equal(sumBy([], item => item.weight), 0);
});

test("yield calculations handle zero totals without producing infinity", () => {
  assert.equal(percentageOf(80, 100), 80);
  assert.equal(percentageOf(10, 0), 0);
  assert.equal(percentageOf(0, 100), 0);
});

test("API errors use server messages, validation details or a safe fallback", () => {
  assert.equal(getApiErrorMessage({ data: { message: "Conflict" } }, "Fallback"), "Conflict");
  assert.equal(getApiErrorMessage({ data: { detail: "Unavailable" } }, "Fallback"), "Unavailable");
  assert.equal(getApiErrorMessage({ data: { title: "Invalid" } }, "Fallback"), "Invalid");
  assert.equal(getApiErrorMessage({ data: { errors: { code: ["Required"], name: ["Too long"] } } }, "Fallback"), "Required\nToo long");
  for (const error of [null, undefined, new Error("Network"), { data: "Invalid" }]) {
    assert.equal(getApiErrorMessage(error, "Fallback"), "Fallback");
  }
});

test("route builders reuse base paths and encode identifiers", () => {
  assert.equal(ROUTE_PATHS.supplierDetails("a/b"), `${ROUTE_PATHS.suppliers}/a%2Fb`);
  const url = new URL(ROUTE_PATHS.receiveSupplierShipment("a&b=1"), "https://erp.example");
  assert.equal(url.pathname, ROUTE_PATHS.addShipment);
  assert.equal(url.searchParams.get("supplierId"), "a&b=1");
  assert.equal([...url.searchParams].length, 1);
});

test("new slaughter forms never share mutable list values", () => {
  const first = createSlaughterFormValues();
  const second = createSlaughterFormValues();
  first.shipments[0].animalsCount = 5;
  first.carcasses.push({ weight: 80 });
  assert.equal(second.shipments[0].animalsCount, 1);
  assert.equal(second.carcasses.length, 1);
});
