import type { Room, UnitRow } from "@/lib/types";
import { toWesternDigits } from "@/lib/sheet-normalize";
import { isPriceCol } from "@/lib/property-numbers";

export const isComponentsCol = (label: string) => /^(المكونات|rooms)$/i.test(label.trim());
export const effectivePlan = (unit: UnitRow) => unit.plan_override || unit.plan_image;
export const normalizeUnitLabel = (value: string) => value.trim().replace(/\s+/g, "").toLowerCase();
export function parseRooms(value: string): Room[] {
  return value.split(/[|+،\n\r]+/).flatMap((part) => {
    const text = part.trim();
    if (!text) return [];
    const match = toWesternDigits(text).match(/\s*[×x]\s*(\d+)\s*$/i);
    const name = match ? text.slice(0, match.index).trim() : text;
    const count = match ? Math.max(1, Number(match[1])) : 1;
    return name ? [{ name, count }] : [];
  });
}

export function sheetUnitPatch(incoming: { status: string; extra: Record<string, string>; rooms?: Room[] }, existing?: UnitRow) {
  const extra = { ...incoming.extra };
  if (existing?.manual_fields?.includes("price")) {
    for (const key of Object.keys(extra)) if (isPriceCol(key)) delete extra[key];
    for (const [key, value] of Object.entries(existing.extra)) if (isPriceCol(key)) extra[key] = value;
  }
  return {
    extra,
    ...(!existing?.manual_fields?.includes("status") ? { status: incoming.status } : {}),
    ...(incoming.rooms !== undefined && !existing?.rooms_locked ? { rooms: incoming.rooms } : {}),
  };
}

export function verifyPlanText(texts: string[], unitLabel: string, area: number | null) {
  const labels = texts.flatMap((text) => text.match(/(?<![A-Za-z0-9])[A-Za-z]{1,2}\s?-?\s?\d{1,3}(?![A-Za-z0-9])/g) ?? []).filter((label) => !/^m\s?[23]$/i.test(label)); // "m2" is an area unit, not a unit label
  const mismatch = labels.find((label) => normalizeUnitLabel(label) !== normalizeUnitLabel(unitLabel));
  const warnings: string[] = [];
  if (!labels.length) warnings.push("no unit label found");
  const numbers = toWesternDigits(texts.join(" ")).replace(/[٫]/g, ".").match(/\d+(?:[.,]\d+)?/g) ?? [];
  if (area === null || !numbers.some((value) => Math.abs(Number(value.replace(",", ".")) - area) <= 0.010001)) warnings.push("area not verified");
  return { error: mismatch ? `label mismatch (found ${mismatch})` : "", warnings };
}

const roomLabels: [RegExp, string][] = [
  [/\bM\s*\.\s*Bedroom\b/gi, "غرفة نوم رئيسية"], [/\bBedroom\b/gi, "غرفة نوم"],
  [/\bLiving\b/gi, "صالة"], [/\bDining\b/gi, "سفرة"], [/\bKitchen\b/gi, "مطبخ"],
  [/\bBath\b/gi, "حمام"], [/\bW\.?C\.?\b/gi, "دورة مياه"], [/\b(?:Laundry|Loundry)\b/gi, "غرفة غسيل"],
  [/\bDressing\b/gi, "غرفة ملابس"], [/\bSTAIRS\b/gi, "سلم"],
];
export function extractRooms(texts: string[]): Room[] {
  let text = texts.join("\n");
  const rooms: Room[] = [];
  for (const [pattern, name] of roomLabels) {
    const count = [...text.matchAll(pattern)].length;
    if (count) rooms.push({ name, count });
    text = text.replace(pattern, " ");
  }
  return rooms;
}