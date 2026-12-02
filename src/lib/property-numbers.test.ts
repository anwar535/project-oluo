import { test } from "node:test";
import assert from "node:assert/strict";
import { computeProjectStats, formatPrice } from "./property-numbers";

test("prices display with Western thousands separators regardless of stored separators", () => {
  for (const value of ["1430000", "1,430,000", "1٬430٬000", "١٬٤٣٠٬٠٠٠", "۱٬۴۳۰٬۰۰۰", "1،430،000", "1.430.000", "1 430 000"]) {
    assert.equal(formatPrice(value), "1,430,000");
  }
});
test("empty, zero, placeholder and non-numeric prices display a dash", () => {
  for (const value of [null, undefined, "", " ", "-", "0", "٠", "0.000.000", "contact sales", "123abc", "-1430000"]) {
    assert.equal(formatPrice(value), "—");
  }
});
test("project minimum price uses the same separator-aware parsing", () => {
  const stats = computeProjectStats([
    { project_id: "22", status: "متاح", extra: { "السعر": "١٬٤٣٠٬٠٠٠" } },
    { project_id: "22", status: "متاح", extra: { "السعر": "1.530.000" } },
  ], ["السعر"]);
  assert.equal(stats.minPrice, 1430000);
  assert.equal(stats.maxPrice, 1530000);
});
test("sales-phase column is removed from public project columns and unit values", async () => {
  const { stripAdminOnly } = await import("./property-numbers");
  const result = stripAdminOnly(
    { columns: ["الدور", "السعر", "مراحل البيع"] },
    [{ extra: { "الدور": "أرضي", "السعر": "1430000", "مراحل البيع": "المرحلة الأولى" } }],
  );
  assert.deepEqual(result.project.columns, ["الدور", "السعر"]);
  assert.deepEqual(result.units[0]?.extra, { "الدور": "أرضي", "السعر": "1430000" });
});
