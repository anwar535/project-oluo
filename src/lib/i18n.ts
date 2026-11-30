// Public UI dictionary and display-time translators. Stored data stays Arabic.
import { toWesternDigits } from "@/lib/sheet-normalize";

export type Lang = "ar" | "en";
export const parseLang = (value: unknown): Lang | undefined => (value === "en" || value === "ar" ? value : undefined);
export const dirOf = (lang: Lang) => (lang === "en" ? "ltr" : "rtl");
export const SITE_URL = "https://project-oluo.lovable.app";
export const langUrl = (path: string, lang: Lang) => `${SITE_URL}${path}${lang === "en" ? "?lang=en" : ""}`;

export const dict = {
  ar: {
    brand: "علو العقارية", nav_home: "الرئيسية", nav_admin: "لوحة التحكم", nav_login: "دخول",
    lang_switch: "English", lang_switch_aria: "Switch to English", arrow: "←",
    home_title: "مشاريعنا", home_intro: "مجموعة من المشاريع السكنية الفاخرة بمواقع مميزة وتشطيبات راقية.",
    home_meta_title: "علو العقارية | مشاريع سكنية فاخرة في الرياض",
    home_meta_desc: "تصفح مشاريع علو العقارية: شقق وفلل سكنية فاخرة بمواقع متميزة في الرياض.",
    filter_all: "الكل", loading: "جاري التحميل...", area: "المساحة", sqm: "م²", from: "يبدأ من", price_from: "السعر يبدأ من",
    sar: "ريال", view_details: "عرض التفاصيل", units_available: "{n} وحدة متاحة", availability: "التوفر", explore: "استكشف المشروع",
    project_fallback: "المشروع", project_not_found: "المشروع غير موجود.", load_error: "تعذر تحميل الصفحة، يرجى المحاولة مرة أخرى.",
    complex_villas: "مجمع فلل فاخرة", complex_apartments: "مجمع شقق سكنية فاخرة", riyadh: "الرياض",
    total_units: "إجمالي الوحدات", prices_from: "الأسعار تبدأ من {price} ريال",
    no_units: "لا توجد وحدات معروضة حالياً لهذا المشروع.", no_match: "لا توجد وحدات مطابقة للبحث.",
    note_estimates: "جميع المعلومات المذكورة تقديرية، والمعتمد هي البيانات الواردة في الوثائق الصادرة من الجهات الرسمية.",
    price_none: "الأسعار قابلة للتغيير دون إشعار مسبق", price_expired: "انتهى سريان الأسعار، يرجى التواصل مع المبيعات للتأكيد",
    price_valid: "تسري الأسعار حتى تاريخ {date}",
    contact_title: "تواصل معنا", unified_number: "الرقم الموحد", booking: "للحجز والاستفسار", call: "اتصال", whatsapp: "واتساب",
    wa_project: "السلام عليكم، أرغب بالاستفسار عن {project}", wa_unit: "السلام عليكم، أرغب بالاستفسار عن {project} - وحدة رقم {unit}",
    wa_area: " - المساحة: {area}", wa_price: " - السعر: {price} ريال",
    toolbar_aria: "البحث وتصفية الوحدات", search_label: "بحث في الوحدات", search_placeholder: "ابحث برقم الوحدة أو أي تفاصيل...",
    sort_aria: "ترتيب الوحدات", sort_available: "المتاح أولاً", sort_area_asc: "المساحة تصاعدي", sort_area_desc: "المساحة تنازلي",
    sort_price_asc: "السعر تصاعدي", sort_price_desc: "السعر تنازلي", sort_unit: "رقم الوحدة",
    view_cards: "عرض البطاقات", view_table: "عرض الجدول", all_statuses: "كل الحالات", floor: "الدور", rooms: "الغرف",
    results: "عدد النتائج", of: "من", reset: "إعادة ضبط",
    unit_no: "رقم الوحدة", unit_short: "الوحدة", price: "السعر", status: "الحالة", details: "التفاصيل", loading_units: "جاري تحميل الوحدات",
    unit_title: "وحدة رقم {unit}", prev: "السابق", next: "التالي", prev_aria: "الوحدة السابقة", next_aria: "الوحدة التالية",
    share: "مشاركة", share_aria: "مشاركة الوحدة", copied: "تم النسخ", copied_live: "تم نسخ رابط الوحدة",
    share_title: "{project} - وحدة {unit}", share_text: "تفاصيل الوحدة {unit} في {project}",
    zoom_plan_aria: "تكبير مخطط الوحدة", plan_alt: "مخطط الوحدة {unit}", tap_zoom: "اضغط للتكبير", video: "مشاهدة فيديو 3D للوحدة",
    rooms_title: "مكونات الوحدة", close: "إغلاق", close_plan_aria: "إغلاق المخطط", zoom_out: "تصغير", zoom_in: "تكبير",
    zoom_reset: "إعادة ضبط التكبير", viewer_hint: "انقر مرتين أو استخدم إصبعين للتكبير، واسحب للتحريك",
    nf_title: "الصفحة غير موجودة", nf_text: "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.", go_home: "الصفحة الرئيسية",
    err_title: "تعذر تحميل الصفحة", err_text: "حدث خطأ من جهتنا. حاول التحديث أو العودة للصفحة الرئيسية.", retry: "إعادة المحاولة",
  },
  en: {
    brand: "Oluo Real Estate", nav_home: "Home", nav_admin: "Dashboard", nav_login: "Sign in",
    lang_switch: "عربي", lang_switch_aria: "التحويل إلى العربية", arrow: "→",
    home_title: "Our Projects", home_intro: "A collection of luxury residential projects in prime locations with refined finishes.",
    home_meta_title: "Oluo Real Estate | Luxury residential projects in Riyadh",
    home_meta_desc: "Browse Oluo Real Estate projects: luxury apartments and villas in prime Riyadh locations.",
    filter_all: "All", loading: "Loading…", area: "Area", sqm: "m²", from: "From", price_from: "Price from",
    sar: "SAR", view_details: "View details", units_available: "{n} units available", availability: "Availability", explore: "Explore project",
    project_fallback: "Project", project_not_found: "Project not found.", load_error: "This page didn't load. Please try again.",
    complex_villas: "Luxury villa compound", complex_apartments: "Luxury residential apartments", riyadh: "Riyadh",
    total_units: "Total units", prices_from: "Prices from SAR {price}",
    no_units: "No units are listed for this project yet.", no_match: "No units match your search.",
    note_estimates: "All information shown is approximate; the data in documents issued by the official authorities prevails.",
    price_none: "Prices are subject to change without prior notice", price_expired: "The price validity period has ended, please contact sales to confirm",
    price_valid: "Prices are valid until {date}",
    contact_title: "Contact us", unified_number: "Unified number", booking: "Bookings & enquiries", call: "Call", whatsapp: "WhatsApp",
    wa_project: "Hello, I'd like details about {project}.", wa_unit: "Hello, I'd like details about {project} – unit {unit}.",
    wa_area: " Area: {area}.", wa_price: " Price: SAR {price}.",
    toolbar_aria: "Search and filter units", search_label: "Search units", search_placeholder: "Search by unit number or any detail…",
    sort_aria: "Sort units", sort_available: "Available first", sort_area_asc: "Area: low to high", sort_area_desc: "Area: high to low",
    sort_price_asc: "Price: low to high", sort_price_desc: "Price: high to low", sort_unit: "Unit number",
    view_cards: "Card view", view_table: "Table view", all_statuses: "All", floor: "Floor", rooms: "Rooms",
    results: "Results", of: "of", reset: "Reset",
    unit_no: "Unit no.", unit_short: "Unit", price: "Price", status: "Status", details: "Details", loading_units: "Loading units",
    unit_title: "Unit {unit}", prev: "Previous", next: "Next", prev_aria: "Previous unit", next_aria: "Next unit",
    share: "Share", share_aria: "Share unit", copied: "Copied", copied_live: "Unit link copied",
    share_title: "{project} – unit {unit}", share_text: "Details of unit {unit} in {project}",
    zoom_plan_aria: "Enlarge unit plan", plan_alt: "Unit {unit} floor plan", tap_zoom: "Tap to zoom", video: "Watch the unit's 3D video",
    rooms_title: "Unit components", close: "Close", close_plan_aria: "Close plan", zoom_out: "Zoom out", zoom_in: "Zoom in",
    zoom_reset: "Reset zoom", viewer_hint: "Double-tap or pinch to zoom, drag to pan",
    nf_title: "Page not found", nf_text: "The page you're looking for doesn't exist or has been moved.", go_home: "Go home",
    err_title: "This page didn't load", err_text: "Something went wrong on our end. Try refreshing or head back home.", retry: "Try again",
  },
} as const;

export type DictKey = keyof (typeof dict)["ar"];
export type Translate = (key: DictKey, vars?: Record<string, string | number>) => string;
export const translator = (lang: Lang): Translate => (key, vars) => {
  const text: string = dict[lang][key] ?? dict.ar[key];
  return vars ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? "")) : text;
};

// Lookup keys ignore diacritics, alef variants, digit scripts and repeated spaces.
const norm = (value: string) => toWesternDigits(value).replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/\s+/g, " ").trim();
const table = (entries: Record<string, string>) => new Map(Object.entries(entries).map(([key, value]) => [norm(key), value]));
const lookup = (map: Map<string, string>, value: string) => map.get(norm(value));

const UNIT_STATUS = table({ "متاح": "Available", "محجوز": "Reserved", "مباع": "Sold", "غير متاح": "Unavailable" });
const PROJECT_STATUS = table({ "متاح للبيع": "For sale", "البيع على الخارطة": "Off-plan", "قريباً": "Coming soon", "مُباع بالكامل": "Sold out" });
const HEADERS = table({
  "رقم الوحدة": "Unit no.", "الدور": "Floor", "المساحة": "Area (m²)", "مساحة الجزء الخاص": "Private area (m²)", "الجزء الخاص": "Private area (m²)",
  "إجمالي المساحة": "Total area (m²)", "الأطوال": "Dimensions (m)", "مسطح البناء": "Built-up area (m²)", "عدد الغرف": "Rooms",
  "غرف الماستر": "Master rooms", "السعر": "Price (SAR)", "المميزات": "Features", "الحالة": "Status", "ملاحظات": "Notes",
});
const FLOORS = table({ "الأرضي": "Ground", "أرضي": "Ground", "الأول": "First", "أول": "First", "الثاني": "Second", "ثاني": "Second", "الملحق": "Roof annex" });
const ROOMS = table({
  "غرفة نوم رئيسية": "Master bedroom", "غرفة نوم": "Bedroom", "غرفة ملابس": "Dressing room", "صالة": "Living room", "سفرة": "Dining room",
  "مطبخ": "Kitchen", "غرفة غسيل": "Laundry room", "حمام": "Bathroom", "دورة مياه": "WC", "سلم": "Stairs", "تراس": "Terrace",
  "غرفة خادمة": "Maid's room", "غرفة عاملة": "Maid's room", "غرفة سائق": "Driver's room", "مجلس": "Majlis", "مستودع": "Storage",
  "مخزن": "Storage", "موقف": "Parking",
});
const FEATURES = table({
  "على الممر": "Overlooking the walkway", "مطلة على المركز المالي": "Overlooks the Financial Center", "تراس": "Terrace", "ترس": "Terrace",
  "جلسة خارجية": "Outdoor seating", "جلسات خارجية": "Outdoor seating areas", "سطح خاص": "Private roof", "مدخل إضافي": "Additional entrance",
  "3 غرف": "3 bedrooms", "واجهة مستقلة": "Independent facade", "زاوية": "Corner unit", "زاويا": "Corner unit",
  "موقف سيارة داخلي": "Indoor car parking", "موقف سيارة": "Car parking", "موقف": "Parking", "موقف يتسع سيارتان": "Parking for two cars",
  "غرفة سائق": "Driver's room", "غرفة عاملة": "Maid's room", "غرفة خادمة": "Maid's room", "غرفة غسيل": "Laundry room",
  "تنسيق حدائق": "Landscaped garden", "حديقة": "Garden", "حديقة خلفية": "Back garden", "مسبح": "Swimming pool", "مصعد": "Elevator",
  "روف توب": "Roof top", "روف": "Roof top", "مخزن": "Storage", "مستودع": "Storage", "ملحق خارجي": "External annex",
  "عدد 2 مدخل": "Two entrances", "ممر جانبي": "Side passage", "مسطحات خضراء": "Green areas", "بالكونة": "Balcony",
  "غرفة ملابس": "Dressing room", "دوبلكس متصل": "Attached duplex", "فيلا مفصولة": "Detached villa",
  "فيلا مفصولة / شارع مقابل": "Detached villa facing the street",
});
const FACADES = table({ "الأمامية": "front", "الشرقية": "east", "الغربية": "west", "الشمالية": "north", "الجنوبية": "south", "الخلفية": "rear" });
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const trUnitStatus = (value: string, lang: Lang) => (lang === "en" ? lookup(UNIT_STATUS, value) ?? value : value);
export const trProjectStatus = (value: string, lang: Lang) => (lang === "en" ? lookup(PROJECT_STATUS, value) ?? value : value);
export const trRoom = (value: string, lang: Lang) => (lang === "en" ? lookup(ROOMS, value) ?? value : value);
/** Column header as shown; units and helper notes in the sheet header are ignored for the lookup. */
export function trHeader(header: string, lang: Lang) {
  if (lang !== "en") return header;
  const base = norm(header).replace(/\(.*$/, "").replace(/م\s?[2²]/g, "").replace(/^ابرز\s+/, "").trim();
  return HEADERS.get(base) ?? header;
}
export function trFloor(value: string, lang: Lang) {
  if (lang !== "en") return value;
  return value.split(/(\s*[+/،]\s*|\s+و\s*)/).map((part, index) => (index % 2 ? part.replace("،", ", ") : lookup(FLOORS, part) ?? part)).join("");
}

export const splitFeatures = (value: string | null | undefined) =>
  (value ?? "").split(/\s*(?:\+|\||،|\r?\n|\s+-\s+)\s*/).map((item) => item.trim()).filter(Boolean);

export function trFeature(segment: string, lang: Lang) {
  if (lang !== "en") return segment;
  const known = lookup(FEATURES, segment);
  if (known) return known;
  const facade = norm(segment).match(/^على الواجهة (\S+)(?: و\s?(\S+))?(?: \(?زاوية\)?)?$/);
  const first = facade?.[1] ? FACADES.get(facade[1]) : undefined;
  const second = facade?.[2] ? FACADES.get(facade[2]) : undefined;
  if (!facade || !first || (facade[2] && !second)) return segment;
  return `${capitalize(first)}${second ? ` & ${second}` : ""} facade${/زاوية/.test(segment) ? " (corner)" : ""}`;
}
/** Whole features cell: Arabic text unchanged, English segments joined with " · ". */
export const translateFeature = (text: string, lang: Lang = "en") =>
  lang === "en" ? splitFeatures(text).map((segment) => trFeature(segment, lang)).join(" · ") : text;

type EnField = "name" | "type" | "tagline" | "district";
type Localized = { [K in EnField]?: string | null } & { [K in `${EnField}_en`]?: string | null };
export const projectText = (project: Localized, field: EnField, lang: Lang) =>
  (lang === "en" && project[`${field}_en`]?.trim()) || project[field] || "";
