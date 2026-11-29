import { useRef, useState } from "react";
import { LockKeyhole, Upload, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import type { ProjectRow, UnitRow } from "@/lib/types";
import { UNIT_STATUSES } from "@/lib/types";
import { isPriceCol } from "./unit-utils";
import { effectivePlan } from "./room-rules";
import { preparePlan, uploadUnitPlan } from "./plan-upload";
import { RoomsEditor } from "./RoomsEditor";
import { BulkPlansDialog } from "./BulkPlansDialog";

export function AdminUnitPlans({ project, units, onRefresh }: { project: ProjectRow; units: UnitRow[]; onRefresh: () => Promise<void> }) {
  const [editing, setEditing] = useState<UnitRow | null>(null);
  const [bulk, setBulk] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const uploadFor = useRef<UnitRow | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const priceCol = project.columns.find(isPriceCol);
  async function patch(unit: UnitRow, changes: Partial<UnitRow>) {
    const { error } = await supabase.from("units").update(changes).eq("id", unit.id);
    if (error) throw error;
    await onRefresh();
  }
  async function action(id: string, work: () => Promise<void>) {
    setBusy(id); setMessage("");
    try { await work(); setMessage("تم الحفظ"); } catch (error) { setMessage(error instanceof Error ? error.message : "تعذر الحفظ"); } finally { setBusy(null); }
  }
  async function manual(unit: UnitRow, field: "status" | "price", value: string) {
    await action(unit.id, async () => {
      const { data, error } = await supabase.from("units").select("*").eq("id", unit.id).single();
      if (error) throw error;
      const current = data as unknown as UnitRow;
      await patch(current, { manual_fields: [...new Set([...(current.manual_fields ?? []), field])], ...(field === "status" ? { status: value } : priceCol ? { extra: { ...current.extra, [priceCol]: value } } : {}) });
    });
  }
  async function unlockField(unit: UnitRow, field: string) {
    await action(unit.id, async () => {
      const { data, error } = await supabase.from("units").select("manual_fields").eq("id", unit.id).single();
      if (error) throw error;
      await patch(unit, { manual_fields: data.manual_fields.filter((value) => value !== field) });
    });
  }
  return <section dir="rtl" className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{project.name} — المخططات والمكونات</h2><Button variant="outline" onClick={() => setBulk(true)} disabled={!!busy}><Upload />رفع مخططات بالجملة</Button></div>
    <input ref={picker} type="file" accept=".png,.jpg,.jpeg,.webp,.pdf" className="hidden" onChange={(e) => { const file = e.target.files?.[0], unit = uploadFor.current; e.target.value = ""; if (file && unit) void action(unit.id, async () => { const plan = await preparePlan(file); try { await uploadUnitPlan(unit, plan); await onRefresh(); } finally { URL.revokeObjectURL(plan.preview); } }); }} />
    {message && <p role="status" className="rounded-lg border border-border bg-muted/40 p-3 text-sm">{message}</p>}
    <div className="overflow-x-auto rounded-lg border border-border"><table className="w-full min-w-[850px] text-right text-sm"><thead className="bg-accent"><tr><th className="p-3">الوحدة</th><th>الحالة</th><th>{priceCol ?? "السعر"}</th><th>المخطط</th><th>المكونات</th><th>الإجراءات</th></tr></thead><tbody>{units.map((unit) => {
      const plan = effectivePlan(unit), locks = unit.manual_fields ?? [];
      return <tr key={unit.id} className="border-t border-border"><td className="p-3 font-bold">{unit.unit_number}</td><td className="p-2"><select aria-label={`حالة ${unit.unit_number}`} value={unit.status} disabled={!!busy} className="h-9 rounded-md border border-border bg-background px-2" onChange={(e) => void manual(unit, "status", e.target.value)}>{UNIT_STATUSES.map((status) => <option key={status}>{status}</option>)}</select>{locks.includes("status") && <FieldLock disabled={!!busy} onUnlock={() => unlockField(unit, "status")} />}</td><td className="p-2"><PriceInput key={`${unit.id}-${unit.extra[priceCol ?? ""]}`} value={unit.extra[priceCol ?? ""] ?? ""} label={`سعر ${unit.unit_number}`} disabled={!!busy || !priceCol} onSave={(value) => manual(unit, "price", value)} />{locks.includes("price") && <FieldLock disabled={!!busy} onUnlock={() => unlockField(unit, "price")} />}</td><td className="p-2">{plan && <img src={plan} alt={`مخطط ${unit.unit_number}`} loading="lazy" decoding="async" className="h-20 w-24 object-contain" />}<span className="text-xs text-brand">{unit.plan_override ? "مخصص" : unit.plan_image ? "من الشيت" : "بدون"}</span></td><td className="max-w-60 p-2"><div className="flex flex-wrap gap-1">{(unit.rooms ?? []).map((room, i) => <span key={i} className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground">{room.name}{room.count > 1 ? ` ×${room.count}` : ""}</span>)}</div>{unit.rooms_locked && <LockKeyhole className="mt-1 h-3 w-3 text-brand" />}</td><td className="p-2"><div className="flex max-w-60 flex-wrap gap-1"><Button size="sm" variant="outline" disabled={!!busy} onClick={() => { uploadFor.current = unit; picker.current?.click(); }}>تغيير المخطط</Button>{unit.plan_override && <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void action(unit.id, () => patch(unit, { plan_override: null, plan_locked: false }))}>إزالة التخصيص</Button>}<Button size="sm" variant="outline" disabled={!!busy} onClick={() => setEditing(unit)}>تعديل المكونات</Button>{unit.rooms_locked && <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void action(unit.id, () => patch(unit, { rooms_locked: false }))}><Unlock />فتح القفل</Button>}</div></td></tr>;
    })}</tbody></table>{!units.length && <p className="p-6 text-center text-muted-foreground">لا توجد وحدات</p>}</div>
    {editing && <RoomsEditor key={editing.id} unit={editing} units={units} onClose={() => setEditing(null)} onSave={(rooms) => patch(editing, { rooms, rooms_locked: true })} />}
    {bulk && <BulkPlansDialog units={units} columns={project.columns} onClose={() => setBulk(false)} onApplied={onRefresh} />}
  </section>;
}
function FieldLock({ onUnlock, disabled }: { onUnlock: () => Promise<void>; disabled: boolean }) { return <Button size="sm" variant="ghost" title="إعادة للشيت" disabled={disabled} onClick={onUnlock}><LockKeyhole className="h-3 w-3 text-brand" />إعادة للشيت</Button>; }
function PriceInput({ value, label, disabled, onSave }: { value: string; label: string; disabled: boolean; onSave: (value: string) => Promise<void> }) {
  const [draft, setDraft] = useState(value);
  return <div className="flex items-center gap-1"><Input className="w-32" aria-label={label} value={draft} disabled={disabled} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && draft !== value) void onSave(draft); }} />{draft !== value && <Button size="sm" disabled={disabled} onClick={() => onSave(draft)}>حفظ</Button>}</div>;
}
