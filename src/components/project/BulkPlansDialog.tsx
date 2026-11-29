import { useEffect, useRef, useState } from "react";
import { Check, CircleAlert, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { isAreaCol, parseNumber } from "./unit-utils";
import { extractRooms, normalizeUnitLabel, verifyPlanText } from "./room-rules";
import { preparePlan, uploadUnitPlan, type PreparedPlan } from "./plan-upload";
import { supabase } from "@/integrations/supabase/client";
import type { UnitRow } from "@/lib/types";

type Review = { file: string; unit?: UnitRow; plan?: PreparedPlan; error: string; warnings: string[]; selected: boolean; applied: boolean };
export function BulkPlansDialog({ units, columns, onClose, onApplied }: { units: UnitRow[]; columns: string[]; onClose: () => void; onApplied: () => Promise<void> }) {
  const [rows, setRows] = useState<Review[]>([]);
  const [busy, setBusy] = useState(false);
  const [ignore, setIgnore] = useState(false);
  const [extract, setExtract] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => { urls.current.forEach((url) => URL.revokeObjectURL(url)); }, []);
  async function review(files: File[]) {
    setBusy(true); setMessage(""); setProgress(0);
    const counts = new Map<string, number>();
    files.forEach((file) => { const key = normalizeUnitLabel(file.name.replace(/\.[^.]+$/, "")); counts.set(key, (counts.get(key) ?? 0) + 1); });
    const next: Review[] = [];
    for (const [index, file] of files.entries()) {
      const label = normalizeUnitLabel(file.name.replace(/\.[^.]+$/, ""));
      const matches = units.filter((unit) => normalizeUnitLabel(unit.unit_number) === label);
      const unit = matches.length === 1 ? matches[0] : undefined;
      const row: Review = { file: file.name, ...(unit ? { unit } : {}), error: !unit ? "unmatched file" : (counts.get(label) ?? 0) > 1 ? "duplicate match" : "", warnings: [], selected: false, applied: false };
      try {
        row.plan = await preparePlan(file); urls.current.push(row.plan.preview);
        if (unit && row.plan.pdf) {
          const areaCol = columns.find(isAreaCol);
          const verification = verifyPlanText(row.plan.texts, unit.unit_number, parseNumber(unit.extra[areaCol ?? ""]));
          row.error = [row.error, verification.error].filter(Boolean).join("; "); row.warnings = verification.warnings;
        }
        row.selected = !!unit && !row.error;
      } catch (error) { row.error = error instanceof Error ? error.message : "تعذر قراءة الملف"; }
      next.push(row); setProgress(Math.round((index + 1) / files.length * 100));
    }
    setRows(next); setBusy(false); setProgress(0);
  }
  async function apply() {
    const selected = rows.filter((row) => row.selected && row.unit && row.plan && !row.applied && (!row.error || ignore));
    setBusy(true); setMessage(""); setProgress(0);
    let done = 0;
    for (const row of selected) {
      if (!row.unit || !row.plan) continue;
      try {
        // Read locks again at apply time so a room edit after review is never overwritten.
        const { data, error } = await supabase.from("units").select("*").eq("id", row.unit.id).single();
        if (error) throw error;
        const current = data as unknown as UnitRow;
        const rooms = extract && !current.rooms_locked && !(current.rooms ?? []).length ? extractRooms(row.plan.texts) : undefined;
        await uploadUnitPlan(current, row.plan, rooms?.length ? rooms : undefined);
        setRows((all) => all.map((item) => item === row ? { ...item, applied: true, selected: false } : item)); done++;
      } catch (error) { setRows((all) => all.map((item) => item === row ? { ...item, error: error instanceof Error ? error.message : "فشل الرفع", selected: false } : item)); }
      setProgress(Math.round((selected.indexOf(row) + 1) / selected.length * 100));
    }
    await onApplied(); setMessage(`تم تطبيق ${done} من ${selected.length}`); setBusy(false);
  }
  return <Dialog open onOpenChange={(open) => !open && !busy && onClose()}><DialogContent dir="rtl" className="max-h-[92dvh] max-w-5xl overflow-y-auto"><DialogTitle>رفع مخططات بالجملة</DialogTitle><DialogDescription className="sr-only">مراجعة المخططات قبل تطبيقها</DialogDescription>
    <input ref={picker} type="file" className="hidden" multiple accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={(e) => { if (e.target.files?.length) void review(Array.from(e.target.files)); e.target.value = ""; }} />
    <div className="grid min-h-28 place-items-center rounded-lg border-2 border-dashed border-border bg-muted/30" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (!busy && e.dataTransfer.files.length) void review(Array.from(e.dataTransfer.files)); }}><Button variant="outline" disabled={busy} onClick={() => picker.current?.click()}><Upload />اختيار ملفات PDF / PNG / JPG</Button></div>
    <div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={ignore} disabled={busy} onChange={(e) => { setIgnore(e.target.checked); if (!e.target.checked) setRows((all) => all.map((row) => row.error ? { ...row, selected: false } : row)); }} />تجاهل الخطأ</label><label className="flex items-center gap-2"><input type="checkbox" checked={extract} disabled={busy} onChange={(e) => setExtract(e.target.checked)} />استخراج المكونات من نص المخطط</label></div>
    {rows.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-right text-sm"><thead><tr className="border-b border-border"><th>تحديد</th><th>المخطط</th><th>الملف</th><th>الوحدة</th><th>التحقق</th></tr></thead><tbody>{rows.map((row, index) => <tr key={index} className="border-b border-border"><td><input aria-label={`تحديد ${row.file}`} type="checkbox" checked={row.selected} disabled={busy || row.applied || !row.unit || !row.plan || (!!row.error && !ignore)} onChange={(e) => setRows((all) => all.map((item, i) => i === index ? { ...item, selected: e.target.checked } : item))} /></td><td className="p-2">{row.plan && <img src={row.plan.preview} alt={row.file} className="h-20 w-24 object-contain" />}</td><td className="max-w-48 break-all p-2">{row.file}</td><td>{row.unit?.unit_number ?? "غير مطابق"}</td><td className="max-w-64 p-2">{row.applied ? <span className="text-brand">تم الرفع ✓</span> : <div className={`flex gap-2 ${row.error ? "text-destructive" : "text-muted-foreground"}`}>{row.error ? <X className="h-4 w-4 shrink-0" /> : row.warnings.length ? <CircleAlert className="h-4 w-4 shrink-0" /> : <Check className="h-4 w-4 shrink-0" />}<span>{row.error || row.warnings.join("; ") || "تم التحقق"}</span></div>}</td></tr>)}</tbody></table></div>}
    {(busy || progress > 0) && <Progress value={progress} aria-label="تقدم معالجة المخططات" />}{message && <p role="status" className="text-sm">{message}</p>}<Button disabled={busy || !rows.some((row) => row.selected && !row.applied)} onClick={apply}>{busy ? "جارٍ المعالجة…" : "تطبيق المحدد"}</Button>
  </DialogContent></Dialog>;
}
