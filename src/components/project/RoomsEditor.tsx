import { useState } from "react";
import { ArrowDown, ArrowUp, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { Room, UnitRow } from "@/lib/types";

const suggestions = ["غرفة نوم رئيسية", "غرفة نوم", "غرفة ملابس", "صالة", "سفرة", "مطبخ", "غرفة غسيل", "حمام", "دورة مياه", "سلم", "تراس", "غرفة خادمة", "غرفة سائق", "مجلس", "مستودع", "موقف"];
export function RoomsEditor({ unit, units, onClose, onSave }: { unit: UnitRow; units: UnitRow[]; onClose: () => void; onSave: (rooms: Room[]) => Promise<void> }) {
  const [rooms, setRooms] = useState<Room[]>(() => (unit.rooms ?? []).map((room) => ({ ...room })));
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const change = (index: number, patch: Partial<Room>) => setRooms((all) => all.map((room, i) => i === index ? { ...room, ...patch } : room));
  const move = (index: number, delta: number) => setRooms((all) => { const next = [...all]; const target = index + delta; if (target < 0 || target >= next.length) return all; [next[index], next[target]] = [next[target], next[index]]; return next; });
  async function save() {
    if (rooms.some((room) => !room.name.trim() || !Number.isInteger(room.count) || room.count < 1)) { setError("أدخل اسم المكون وعدداً صحيحاً لا يقل عن 1"); return; }
    setBusy(true); setError("");
    try { await onSave(rooms.map((room) => ({ ...room, name: room.name.trim() }))); onClose(); } catch (error) { setError(error instanceof Error ? error.message : "تعذر الحفظ"); } finally { setBusy(false); }
  }
  return <Dialog open onOpenChange={(open) => !open && !busy && onClose()}><DialogContent dir="rtl" className="max-h-[90dvh] overflow-y-auto max-w-2xl"><DialogTitle>مكونات الوحدة {unit.unit_number}</DialogTitle><DialogDescription className="sr-only">تعديل مكونات الوحدة</DialogDescription>
    <div className="flex flex-wrap gap-2"><select aria-label="الوحدة المصدر" className="h-9 rounded-md border border-border bg-background px-2" value={source} onChange={(e) => setSource(e.target.value)}><option value="">اختر وحدة</option>{units.filter((item) => item.id !== unit.id).map((item) => <option key={item.id} value={item.id}>{item.unit_number}</option>)}</select><Button variant="outline" disabled={!source || busy} onClick={() => setRooms((units.find((item) => item.id === source)?.rooms ?? []).map((room) => ({ ...room })))}>نسخ من وحدة أخرى</Button></div>
    <datalist id="room-suggestions">{suggestions.map((name) => <option key={name} value={name} />)}</datalist>
    <div className="space-y-2">{rooms.map((room, index) => <div key={index} className="flex flex-wrap items-center gap-1.5 border-b border-border pb-2"><Input aria-label={`اسم المكون ${index + 1}`} list="room-suggestions" className="min-w-32 flex-1" value={room.name} onChange={(e) => change(index, { name: e.target.value })} /><Button size="icon" variant="outline" aria-label="تقليل العدد" disabled={room.count <= 1} onClick={() => change(index, { count: room.count - 1 })}><Minus /></Button><Input type="number" aria-label={`عدد المكون ${index + 1}`} min={1} step={1} className="w-16" value={room.count} onChange={(e) => change(index, { count: Math.max(1, Math.floor(Number(e.target.value))) })} /><Button size="icon" variant="outline" aria-label="زيادة العدد" onClick={() => change(index, { count: room.count + 1 })}><Plus /></Button><Button size="icon" variant="ghost" aria-label="تحريك لأعلى" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp /></Button><Button size="icon" variant="ghost" aria-label="تحريك لأسفل" disabled={index === rooms.length - 1} onClick={() => move(index, 1)}><ArrowDown /></Button><Button size="icon" variant="ghost" aria-label="حذف المكون" onClick={() => setRooms((all) => all.filter((_, i) => i !== index))}><Trash2 /></Button></div>)}</div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}<div className="flex justify-between gap-2"><Button variant="outline" disabled={busy} onClick={() => setRooms((all) => [...all, { name: "", count: 1 }])}><Plus />إضافة مكون</Button><Button disabled={busy} onClick={save}>{busy ? "جارٍ الحفظ…" : "حفظ"}</Button></div>
  </DialogContent></Dialog>;
}
