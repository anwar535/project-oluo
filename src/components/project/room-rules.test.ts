import { describe, test } from "node:test";
import assert from "node:assert/strict";
import type { UnitRow } from "@/lib/types";
import { effectivePlan, extractRooms, isComponentsCol, normalizeUnitLabel, parseRooms, sheetUnitPatch, verifyPlanText } from "./room-rules";

const unit: UnitRow = { id: "1", project_id: "22", unit_number: "A02", status: "محجوز", plan_image: "sheet.png", plan_override: "custom.png", plan_locked: true, sort_order: 0, extra: { السعر: "1,500,000", المساحة: "135.47" }, rooms: [{ name: "مطبخ", count: 1 }], rooms_locked: true, manual_fields: ["price", "status"] };
const incoming = { status: "متاح", extra: { السعر: "900000", المساحة: "140" }, rooms: [{ name: "صالة", count: 1 }] };
describe("sheet room and override rules", () => {
  test("parses the requested حمام ×2 | صالة example", () => assert.deepEqual(parseRooms("حمام ×2 | صالة"), [{ name: "حمام", count: 2 }, { name: "صالة", count: 1 }]));
  test("splits + Arabic comma and newline and drops empty names", () => assert.deepEqual(parseRooms(" مطبخ + حمام ، صالة\nتراس | |"), ["مطبخ", "حمام", "صالة", "تراس"].map((name) => ({ name, count: 1 }))));
  test("accepts x N and Arabic counts with a minimum of one", () => assert.deepEqual(parseRooms("حمام x ٣|صالة ×0"), [{ name: "حمام", count: 3 }, { name: "صالة", count: 1 }]));
  test("recognizes only dedicated components headers", () => { assert.equal(isComponentsCol(" المكونات "), true); assert.equal(isComponentsCol("ROOMS"), true); assert.equal(isComponentsCol("غرف الماستر"), false); });
  test("does not write rooms when no components header exists", () => assert.equal("rooms" in sheetUnitPatch({ status: "متاح", extra: {} }, { ...unit, rooms_locked: false }), false));
  test("does not write locked rooms", () => assert.equal("rooms" in sheetUnitPatch(incoming, unit), false));
  test("updates unlocked rooms", () => assert.deepEqual(sheetUnitPatch(incoming, { ...unit, rooms_locked: false }).rooms, incoming.rooms));
  test("an empty components cell clears unlocked rooms", () => assert.deepEqual(sheetUnitPatch({ ...incoming, rooms: [] }, { ...unit, rooms_locked: false }).rooms, []));
  test("preserves manually locked price but updates area", () => assert.deepEqual(sheetUnitPatch(incoming, unit).extra, { السعر: "1,500,000", المساحة: "140" }));
  test("does not write manually locked status", () => assert.equal("status" in sheetUnitPatch(incoming, unit), false));
  test("releasing manual locks restores sheet price and status", () => { const patch = sheetUnitPatch(incoming, { ...unit, manual_fields: [] }); assert.equal(patch.status, "متاح"); assert.equal(patch.extra["السعر"], "900000"); });
  test("never writes plan or locking fields", () => { const patch = sheetUnitPatch(incoming, unit); for (const field of ["plan_override", "plan_locked", "rooms_locked", "manual_fields", "plan_image"]) assert.equal(field in patch, false); });
  test("custom plan wins and clearing it uses the sheet plan", () => { assert.equal(effectivePlan(unit), "custom.png"); assert.equal(effectivePlan({ ...unit, plan_override: null }), "sheet.png"); });
});
describe("bulk plan checks", () => {
  test("matching filenames ignore case and spaces only", () => { assert.equal(normalizeUnitLabel(" A 02 "), "a02"); assert.notEqual(normalizeUnitLabel("prefix-A02"), "a02"); });
  test("matching label and area verify successfully", () => assert.deepEqual(verifyPlanText(["A02", "135.47"], "A02", 135.47), { error: "", warnings: [] }));
  test("finds unit-like tokens inside longer PDF text items", () => assert.equal(verifyPlanText(["Unit B99 - Area 135.47"], "A02", 135.47).error, "label mismatch (found B99)"));
  test("different unit label is an error", () => assert.equal(verifyPlanText(["A03", "135.47"], "A02", 135.47).error, "label mismatch (found A03)"));
  test("any conflicting label is an error even if one matches", () => assert.equal(verifyPlanText(["A02", "B03"], "A02", 135.47).error, "label mismatch (found B03)"));
  test("missing label is a warning", () => assert.deepEqual(verifyPlanText(["135.47"], "A02", 135.47).warnings, ["no unit label found"]));
  test("area tolerance is ±0.01", () => { assert.deepEqual(verifyPlanText(["A02", "135.48"], "A02", 135.47).warnings, []); assert.deepEqual(verifyPlanText(["A02", "135.49"], "A02", 135.47).warnings, ["area not verified"]); });
  test("maps labels and counts duplicates, without counting master twice", () => assert.deepEqual(extractRooms(["M.Bedroom", "Bedroom", "Bedroom", "Living", "Bath", "Bath"]), [{ name: "غرفة نوم رئيسية", count: 1 }, { name: "غرفة نوم", count: 2 }, { name: "صالة", count: 1 }, { name: "حمام", count: 2 }]));
  test("maps all requested labels and ignores appliance abbreviations", () => assert.deepEqual(extractRooms(["Dining Kitchen WC W.C Laundry Loundry Dressing STAIRS D.W W.M ELE. D"]), [{ name: "سفرة", count: 1 }, { name: "مطبخ", count: 1 }, { name: "دورة مياه", count: 2 }, { name: "غرفة غسيل", count: 2 }, { name: "غرفة ملابس", count: 1 }, { name: "سلم", count: 1 }]));
});test("area units such as m2 on a plan are not read as a unit label", () => {
  assert.deepEqual(verifyPlanText(["A02", "135.47 m2"], "A02", 135.47), { error: "", warnings: [] });
  assert.equal(verifyPlanText(["A10", "88.87 m2"], "A03", 88.87).error, "label mismatch (found A10)");
});
