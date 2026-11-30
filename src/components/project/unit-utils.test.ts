import { describe, test } from "node:test";
import assert from "node:assert/strict";
import type { UnitRow } from "@/lib/types";
import { sortUnits, statusStyle, visibleStatuses } from "./unit-utils";

test("status chips: all units always shown, a status only when its count is above 0", () => {
  assert.deepEqual(visibleStatuses({ "متاح": 5, "محجوز": 2, "مباع": 0, "غير متاح": 0 }), ["كل الحالات", "متاح", "محجوز"]);
  assert.deepEqual(visibleStatuses({}), ["كل الحالات"]);
});

const unit = (id: string, status: string, price = "1,000,000"): UnitRow => ({
  id,
  project_id: "22",
  unit_number: id,
  status,
  plan_image: null,
  sort_order: Number(id),
  extra: { "السعر": price, "المساحة": "200" },
});

describe("unit price visibility", () => {
  test("shows price only for متاح and hides it for محجوز, مباع and غير متاح", () => {
    assert.equal(statusStyle("متاح").hidePrice, false);
    assert.equal(statusStyle("محجوز").hidePrice, true);
    assert.equal(statusStyle("مباع").hidePrice, true);
    assert.equal(statusStyle("غير متاح").hidePrice, true);
  });
});

describe("unit sorting", () => {
  test("puts available first, reserved second and keeps sheet order inside each group", () => {
    const units = [unit("1", "مباع"), unit("2", "محجوز"), unit("3", "متاح"), unit("4", "متاح"), unit("5", "محجوز")];
    assert.deepEqual(sortUnits(units, "available", "المساحة", "السعر").map((item) => item.id), ["3", "4", "2", "5", "1"]);
  });

  test("sorts available units by ascending price and leaves other units in sheet order", () => {
    const units = [unit("1", "مباع", "100"), unit("2", "متاح", "2,000"), unit("3", "متاح", "1,000"), unit("4", "محجوز", "50")];
    assert.deepEqual(sortUnits(units, "price-asc", "المساحة", "السعر").map((item) => item.id), ["3", "2", "1", "4"]);
  });
});

describe("plan image sizes", () => {
  test("requests a Drive thumbnail at the given width and leaves other URLs alone", async () => {
    const { driveSized } = await import("./unit-utils");
    assert.equal(driveSized("https://drive.google.com/thumbnail?id=abc&sz=w2000", 1200), "https://drive.google.com/thumbnail?id=abc&sz=w1200");
    assert.equal(driveSized("https://drive.google.com/thumbnail?sz=w1600&id=abc", 2400), "https://drive.google.com/thumbnail?sz=w2400&id=abc");
    assert.equal(driveSized("https://example.com/plan.png?sz=w2000", 1200), "https://example.com/plan.png?sz=w2000");
  });
});
