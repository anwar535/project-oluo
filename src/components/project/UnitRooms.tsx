import { ArrowUpRight, Bath, Bed, BedDouble, CookingPot, Home, Shirt, Sofa, Sun, Toilet, UtensilsCrossed, WashingMachine } from "lucide-react";
import type { Room } from "@/lib/types";

function roomIcon(name: string) {
  if (/نوم.*رئيس|ماستر/.test(name)) return BedDouble;
  if (/نوم/.test(name)) return Bed;
  if (/صالة/.test(name)) return Sofa;
  if (/سفرة/.test(name)) return UtensilsCrossed;
  if (/مطبخ/.test(name)) return CookingPot;
  if (/حمام/.test(name)) return Bath;
  if (/دورة مياه/.test(name)) return Toilet;
  if (/غسيل/.test(name)) return WashingMachine;
  if (/ملابس/.test(name)) return Shirt;
  if (/سلم/.test(name)) return ArrowUpRight;
  if (/تراس/.test(name)) return Sun;
  return Home;
}
export function UnitRooms({ rooms = [] }: { rooms?: Room[] }) {
  if (!rooms.length) return null;
  return <section className="mt-5 border-t border-border pt-4"><h3 className="mb-3 text-sm font-bold text-navy">مكونات الوحدة</h3><div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">{rooms.map((room, index) => {
    const Icon = roomIcon(room.name);
    return <div key={`${room.name}-${index}`} className="relative rounded-lg border border-border bg-muted/40 p-3 text-center"><Icon className="mx-auto mb-2 h-5 w-5 text-brand" /><span className="break-words text-sm font-semibold">{room.name}</span>{room.count > 1 && <span className="mt-2 block text-xs font-bold text-brand">×{room.count}</span>}</div>;
  })}</div></section>;
}