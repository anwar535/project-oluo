import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { dict, projectText, trFloor, trHeader, trProjectStatus, trRoom, trUnitStatus, translateFeature } from "@/lib/i18n";

describe("dictionary", () => {
  test("has identical keys in Arabic and English", () => {
    assert.deepEqual(Object.keys(dict.en).sort(), Object.keys(dict.ar).sort());
  });
  test("leaves no empty string", () => {
    for (const lang of ["ar", "en"] as const) for (const value of Object.values(dict[lang])) assert.notEqual(value.trim(), "");
  });
});

describe("data labels", () => {
  test("translates statuses and falls back to the original text", () => {
    assert.deepEqual(["متاح", "محجوز", "مباع", "غير متاح"].map((s) => trUnitStatus(s, "en")), ["Available", "Reserved", "Sold", "Unavailable"]);
    assert.deepEqual(["متاح للبيع", "البيع على الخارطة", "قريباً", "مُباع بالكامل"].map((s) => trProjectStatus(s, "en")), ["For sale", "Off-plan", "Coming soon", "Sold out"]);
    assert.equal(trUnitStatus("تحت الإجراء", "en"), "تحت الإجراء");
    assert.equal(trUnitStatus("متاح", "ar"), "متاح");
  });
  test("translates column headers as written in the sheet", () => {
    assert.equal(trHeader("المساحة م٢", "en"), "Area (m²)");
    assert.equal(trHeader("الجزء الخاص م²", "en"), "Private area (m²)");
    assert.equal(trHeader("مساحة الجزء الخاص", "en"), "Private area (m²)");
    assert.equal(trHeader("مسطح البناء م٢", "en"), "Built-up area (m²)");
    assert.equal(trHeader("أبرز المميزات ( كمثال واجهة / زاوية )", "en"), "Features");
    assert.equal(trHeader("الأطوال", "en"), "Dimensions (m)");
    assert.equal(trHeader("غرف الماستر", "en"), "Master rooms");
    assert.equal(trHeader("السعر", "en"), "Price (SAR)");
    assert.equal(trHeader("عمود جديد", "en"), "عمود جديد");
    assert.equal(trHeader("السعر", "ar"), "السعر");
  });
  test("translates floors, including compound values", () => {
    assert.equal(trFloor("الأرضي", "en"), "Ground");
    assert.equal(trFloor("الاول", "en"), "First");
    assert.equal(trFloor("الملحق", "en"), "Roof annex");
    assert.equal(trFloor("أرضي + أول", "en"), "Ground + First");
    assert.equal(trFloor("أول + ثاني", "en"), "First + Second");
    assert.equal(trFloor("appartmint 4", "en"), "appartmint 4");
  });
  test("translates room names", () => {
    assert.equal(trRoom("غرفة نوم رئيسية", "en"), "Master bedroom");
    assert.equal(trRoom("غرفة عاملة", "en"), "Maid's room");
    assert.equal(trRoom("مخزن", "en"), "Storage");
    assert.equal(trRoom("غرفة ألعاب", "en"), "غرفة ألعاب");
  });
  test("prefers English project fields and falls back to Arabic", () => {
    assert.equal(projectText({ name: "مشروع علو 22", name_en: "Oluo 22" }, "name", "en"), "Oluo 22");
    assert.equal(projectText({ name: "مشروع علو 22", name_en: " " }, "name", "en"), "مشروع علو 22");
    assert.equal(projectText({ name: "مشروع علو 22", name_en: "Oluo 22" }, "name", "ar"), "مشروع علو 22");
  });
});

describe("translateFeature", () => {
  const cases: [string, string][] = [
    ["على الممر", "Overlooking the walkway"],
    ["مطلة على المركز المالي", "Overlooks the Financial Center"],
    ["ترس", "Terrace"],
    ["جلسات خارجية", "Outdoor seating areas"],
    ["مدخل اضافي", "Additional entrance"],
    ["٣ غرف", "3 bedrooms"],
    ["زاويا", "Corner unit"],
    ["موقف يتسع سيارتان", "Parking for two cars"],
    ["عدد 2 مدخل", "Two entrances"],
    ["فيلا مفصولة / شارع مقابل", "Detached villa facing the street"],
    ["على الواجهة الأمامية", "Front facade"],
    ["على الواجهة الخلفية", "Rear facade"],
    ["على الواجهة الأمامية و الشرقية (زاوية)", "Front & east facade (corner)"],
    ["على الواجهة الشمالية والغربية", "North & west facade"],
    ["على الواجهة الداخلية", "على الواجهة الداخلية"],
  ];
  for (const [source, expected] of cases) test(`${source} → ${expected}`, () => assert.equal(translateFeature(source), expected));
  test("splits on every separator and keeps unknown segments in Arabic", () => {
    assert.equal(translateFeature("تراس + مسبح | مصعد، حديقة خلفية\nروف - ميزة خاصة"), "Terrace · Swimming pool · Elevator · Back garden · Roof top · ميزة خاصة");
  });
  test("returns Arabic text untouched in Arabic", () => {
    assert.equal(translateFeature("تراس + مسبح", "ar"), "تراس + مسبح");
  });
});
