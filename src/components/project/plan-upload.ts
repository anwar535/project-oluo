import { supabase } from "@/integrations/supabase/client";
import type { Room, UnitRow } from "@/lib/types";

export type PreparedPlan = { blob: Blob; preview: string; texts: string[]; pdf: boolean };
// Reuse the existing public bucket with admin-only write policies.
const PLAN_BUCKET = "plans";
const MAX_BYTES = 1_500_000;
function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("تعذر تجهيز الصورة")), "image/png"));
}
export function contentBounds(data: Uint8ClampedArray, width: number, height: number, padding = 24) {
  let left = width, top = height, right = -1, bottom = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    if (data[i + 3] > 0 && (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245)) {
      left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) return { x: 0, y: 0, width, height };
  const x = Math.max(0, left - padding), y = Math.max(0, top - padding);
  return { x, y, width: Math.min(width, right + padding + 1) - x, height: Math.min(height, bottom + padding + 1) - y };
}
export async function preparePlan(file: File): Promise<PreparedPlan> {
  if (file.size > 40_000_000) throw new Error("حجم الملف يتجاوز 40MB");
  const pdf = /\.pdf$/i.test(file.name);
  if (!/\.(pdf|png|jpe?g|webp)$/i.test(file.name)) throw new Error("نوع الملف غير مدعوم");
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("تعذر تجهيز المخطط");
  const texts: string[] = [];
  if (pdf) {
    const [pdfjs, worker] = await Promise.all([import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
    const documentPdf = await task.promise;
    try {
      const page = await documentPdf.getPage(1);
      const viewport = page.getViewport({ scale: 2400 / page.getViewport({ scale: 1 }).width });
      canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
      const content = await page.getTextContent();
      for (const item of content.items) if ("str" in item) texts.push(item.str);
      await page.render({ canvas, canvasContext: context, viewport, background: "white" }).promise;
    } finally { await task.destroy(); }
  } else {
    const image = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 2400 / image.width);
      canvas.width = Math.ceil(image.width * scale); canvas.height = Math.ceil(image.height * scale);
      context.fillStyle = "white"; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    } finally { image.close(); }
  }
  const bounds = contentBounds(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
  const cropped = document.createElement("canvas");
  cropped.width = bounds.width; cropped.height = bounds.height;
  const cropContext = cropped.getContext("2d");
  if (!cropContext) throw new Error("تعذر قص المخطط");
  cropContext.fillStyle = "white"; cropContext.fillRect(0, 0, cropped.width, cropped.height);
  cropContext.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, cropped.width, cropped.height);
  let blob = await canvasBlob(cropped);
  while (blob.size > MAX_BYTES && cropped.width > 500) {
    const resized = document.createElement("canvas");
    resized.width = Math.round(cropped.width * 0.85); resized.height = Math.round(cropped.height * 0.85);
    resized.getContext("2d")?.drawImage(cropped, 0, 0, resized.width, resized.height);
    cropped.width = resized.width; cropped.height = resized.height;
    cropContext.drawImage(resized, 0, 0); blob = await canvasBlob(cropped);
  }
  if (blob.size > MAX_BYTES) throw new Error("تعذر ضغط المخطط إلى 1.5MB");
  return { blob, preview: URL.createObjectURL(blob), texts, pdf };
}
export async function uploadUnitPlan(unit: UnitRow, plan: PreparedPlan, rooms?: Room[]) {
  const path = `unit-plans/${unit.project_id}/${unit.unit_number}.png`;
  const { error } = await supabase.storage.from(PLAN_BUCKET).upload(path, plan.blob, { upsert: true, contentType: "image/png", cacheControl: "3600" });
  if (error) throw new Error(`تعذر رفع المخطط: ${error.message}`);
  const { data } = supabase.storage.from(PLAN_BUCKET).getPublicUrl(path);
  const { error: updateError } = await supabase.from("units").update({ plan_override: `${data.publicUrl}?v=${Date.now()}`, plan_locked: true, ...(rooms ? { rooms } : {}) }).eq("id", unit.id);
  if (updateError) throw updateError;
}
