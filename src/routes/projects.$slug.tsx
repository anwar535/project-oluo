import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Phone } from "lucide-react";
import type { UnitRow } from "@/lib/types";
import { priceValidity } from "@/lib/sheet-normalize";
import { formatNumber } from "@/lib/property-numbers";
import { dict, langUrl, projectText, trUnitStatus, type Lang } from "@/lib/i18n";
import { requestIsMobile, useI18n } from "@/lib/lang";
import { projectQuery } from "@/lib/public-data.functions";
import { LangToggle } from "@/components/LangToggle";
import { MobileContactBar } from "@/components/project/MobileContactBar";
import { UnitCard } from "@/components/project/UnitCard";
import { UnitGridSkeleton } from "@/components/project/UnitGridSkeleton";
import { UnitsTable, MobileUnitsTable } from "@/components/project/UnitsTable";
import { UnitsToolbar } from "@/components/project/UnitsToolbar";
import { cellText, distinctUnitValues, driveSized, isAreaCol, isFloorCol, isPriceCol, isRoomsCol, isVideoCol, lowestAvailablePrice, sortUnits, type StatusFilter, type UnitSort } from "@/components/project/unit-utils";
import logo from "@/assets/logo.png";
import { effectivePlan, isComponentsCol } from "@/components/project/room-rules";

// The details sheet (and the plan viewer inside it) loads on first use, not with the page.
const loadSheet = () => import("@/components/project/UnitDetailsSheet").then((module) => ({ default: module.UnitDetailsSheet }));
const UnitDetailsSheet = lazy(loadSheet);

const origin = (url: string | null | undefined) => {
  try { return url ? new URL(url).origin : null; } catch { return null; }
};

export const Route = createFileRoute("/projects/$slug")({
  validateSearch: (search: Record<string, unknown>): { unit?: string } => {
    const unit = search["unit"];
    const value = typeof unit === "number" ? String(unit) : typeof unit === "string" ? unit.trim() : "";
    return value ? { unit: value } : {};
  },
  loaderDeps: ({ search }) => ({ unit: search.unit }),
  loader: async ({ params, context, deps }) => {
    const data = await context.queryClient.ensureQueryData(projectQuery(params.slug));
    if (!data) throw notFound();
    const openUnit = deps.unit ? data.units.find((unit) => unit.unit_number === deps.unit) : undefined;
    const plan = openUnit ? effectivePlan(openUnit) : null;
    return { data, loadedAt: Date.now(), lang: context.lang, mobile: requestIsMobile(), planPreload: plan ? driveSized(plan, 1200) : null };
  },
  head: ({ loaderData, params }) => {
    const lang: Lang = loaderData?.lang ?? "ar";
    const project = loaderData?.data.project;
    const brand = dict[lang].brand;
    if (!project) return { meta: [{ title: `${dict[lang].project_fallback} | ${brand}` }, { name: "robots", content: "noindex" }] };
    const path = `/projects/${params.slug}`;
    const title = `${projectText(project, "name", lang)} | ${brand}`;
    const description = [projectText(project, "tagline", lang), projectText(project, "district", lang)].filter(Boolean).join(" — ");
    const cover = /^https:\/\//.test(project.cover_image ?? "") ? project.cover_image : null;
    const preconnect = [...new Set([origin(cover), origin(loaderData.planPreload), ...(origin(loaderData.planPreload) === "https://drive.google.com" ? ["https://lh3.googleusercontent.com"] : [])])].filter((value): value is string => !!value);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: langUrl(path, lang) },
        { property: "og:locale", content: lang === "en" ? "en_US" : "ar_SA" },
        ...(cover ? [{ property: "og:image", content: cover }, { name: "twitter:image", content: cover }] : []),
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: langUrl(path, lang) },
        { rel: "alternate", hrefLang: "ar", href: langUrl(path, "ar") },
        { rel: "alternate", hrefLang: "en", href: langUrl(path, "en") },
        { rel: "alternate", hrefLang: "x-default", href: langUrl(path, "ar") },
        ...preconnect.map((href) => ({ rel: "preconnect", href })),
        ...(loaderData.planPreload ? [{ rel: "preload", as: "image", href: loaderData.planPreload, fetchPriority: "high" as const }] : []),
      ],
    };
  },
  component: ProjectPage,
  pendingComponent: () => <div className="mx-auto max-w-7xl px-3 py-10 sm:px-6"><UnitGridSkeleton /></div>,
  notFoundComponent: () => <PageMessage text="project_not_found" />,
  errorComponent: () => <PageMessage text="load_error" />,
});

function PageMessage({ text }: { text: "project_not_found" | "load_error" }) {
  const { t } = useI18n();
  return <div className="flex min-h-screen items-center justify-center"><p className="text-muted-foreground">{t(text)}</p></div>;
}

const CONTACT_PHONES = ["0570020095", "0570020093", "0554745500"];
const UNIFIED_PHONE = "9200022287";

function toIntl(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("966")) return digits;
  if (digits.startsWith("0")) return `966${digits.slice(1)}`;
  return `966${digits}`;
}
const telHref = (phone: string) => `tel:+${toIntl(phone)}`;
const waHref = (phone: string, text?: string) => `https://wa.me/${toIntl(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
const heroDelay = (seconds: number) => ({ animationDelay: `${seconds}s` });

function ProjectPage() {
  const loaded = Route.useLoaderData();
  const { slug } = Route.useParams();
  const { unit: unitParam } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { lang, t } = useI18n();
  const { data } = useQuery({ ...projectQuery(slug), initialData: loaded.data, initialDataUpdatedAt: loaded.loadedAt });
  const { project, units } = data ?? loaded.data;
  const columns = useMemo(() => (project.columns ?? []).filter((column) => !isComponentsCol(column)), [project.columns]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("كل الحالات");
  const [search_, setSearch] = useState("");
  const [sort, setSort] = useState<UnitSort>("available");
  const [floorFilter, setFloorFilter] = useState("");
  const [roomsFilter, setRoomsFilter] = useState("");
  // The server guesses phone or desktop from the request so the first paint already has the right layout.
  const [isMobile, setIsMobile] = useState(loaded.mobile);
  const [view, setView] = useState<"grid" | "table">(loaded.mobile ? "grid" : "table");
  const [contactVisible, setContactVisible] = useState(false);
  const [sheetUsed, setSheetUsed] = useState(false);
  const contactRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const apply = () => { setIsMobile(query.matches); setView(query.matches ? "grid" : "table"); };
    if (query.matches !== loaded.mobile) apply();
    query.addEventListener("change", apply);
    const warm = window.setTimeout(() => void loadSheet(), 3000);
    return () => { query.removeEventListener("change", apply); window.clearTimeout(warm); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const element = contactRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setContactVisible(!!entry?.isIntersecting), { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const areaCol = columns.find(isAreaCol);
  const priceCol = columns.find(isPriceCol);
  const floorCol = columns.find(isFloorCol);
  const roomsCol = columns.find(isRoomsCol);
  const floorValues = useMemo(() => distinctUnitValues(units, floorCol), [units, floorCol]);
  const roomValues = useMemo(() => distinctUnitValues(units, roomsCol), [units, roomsCol]);

  const visible = useMemo(() => {
    const query = search_.trim().toLowerCase();
    const filtered = units.filter((unit) => {
      if (statusFilter !== "كل الحالات" && unit.status !== statusFilter) return false;
      if (floorFilter && floorCol && unit.extra?.[floorCol]?.trim() !== floorFilter) return false;
      if (roomsFilter && roomsCol && unit.extra?.[roomsCol]?.trim() !== roomsFilter) return false;
      if (query) {
        const shown = lang === "en" ? `${trUnitStatus(unit.status, lang)} ${columns.map((column) => cellText(column, unit.extra?.[column], lang)).join(" ")}` : "";
        const haystack = `${unit.unit_number} ${Object.values(unit.extra ?? {}).join(" ")} ${shown}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
    return sortUnits(filtered, sort, areaCol, priceCol);
  }, [units, statusFilter, search_, floorFilter, roomsFilter, floorCol, roomsCol, sort, areaCol, priceCol, lang, columns]);

  const counts = useMemo(() => ({
    total: units.length,
    available: units.filter((unit) => unit.status === "متاح").length,
    reserved: units.filter((unit) => unit.status === "محجوز").length,
    sold: units.filter((unit) => unit.status === "مباع").length,
    unavailable: units.filter((unit) => unit.status === "غير متاح").length,
  }), [units]);
  const startingPrice = lowestAvailablePrice(units, priceCol);
  const active = unitParam ? units.find((unit) => unit.unit_number === unitParam) ?? null : null;
  const publicColumns = useMemo(() => columns.filter((column) => !isVideoCol(column)), [columns]);
  const hasActiveFilters = !!(search_.trim() || floorFilter || roomsFilter || statusFilter !== "كل الحالات" || sort !== "available");
  useEffect(() => { if (active) setSheetUsed(true); }, [active]);

  const openUnit = (unit: UnitRow) => {
    void navigate({ replace: true, resetScroll: false, search: (previous) => ({ ...previous, unit: unit.unit_number }) });
  };
  const closeUnit = () => {
    void navigate({ replace: true, resetScroll: false, search: ({ unit: _closed, ...rest }) => rest });
  };
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("كل الحالات");
    setFloorFilter("");
    setRoomsFilter("");
    setSort("available");
  };

  const arabicTitle = /^مشروع/.test(project.name) ? project.name : `مشروع ${project.name}`;
  const projectName = projectText(project, "name", lang);
  const primaryTitle = lang === "en" && project.name_en?.trim() ? project.name_en.trim() : arabicTitle;
  const complexLabel = (lang === "en" && project.type_en?.trim()) || t(project.category === "Villas" ? "complex_villas" : "complex_apartments");
  const districtLine = (() => {
    const english = lang === "en" ? project.district_en?.trim() : "";
    if (english) return /riyadh/i.test(english) ? english : `${english}, ${t("riyadh")}`;
    const district = (project.district ?? "").trim();
    if (!district) return t("riyadh");
    let value = district;
    if (!/^حي\s/.test(value)) value = `حي ${value}`;
    if (!/الرياض\s*$/.test(value)) value = `${value} - الرياض`;
    return value;
  })();
  const validity = priceValidity(project.price_valid_until);
  const validityText = validity.state === "valid" ? t("price_valid", { date: validity.date }) : t(validity.state === "expired" ? "price_expired" : "price_none");
  const projectMessage = t("wa_project", { project: projectName });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="group relative w-full overflow-hidden bg-black text-white">
        {project.cover_image && (
          <img
            src={project.cover_image}
            alt={projectName}
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="animate-hero-image absolute inset-0 h-full w-full object-cover opacity-[0.92] transition-transform duration-[900ms] ease-out group-hover:scale-105"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/55 to-black" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black via-black/70 to-transparent" />
        <div className="pointer-events-none absolute end-4 top-4 z-10 inline-flex select-none items-center animate-fade-in-up md:end-6 md:top-6">
          <img src={logo} alt={t("brand")} width={43} height={48} className="h-10 w-auto md:h-12" style={{ filter: "brightness(0) invert(1)" }} draggable={false} />
        </div>
        <LangToggle className="absolute start-4 top-4 z-10 md:start-6 md:top-6" />
        <div className="relative mx-auto flex min-h-[66vh] max-w-7xl flex-col justify-end px-5 pb-8 pt-16 text-center sm:px-6 md:min-h-[76vh] md:pb-12 md:pt-28">
          <h1 style={heroDelay(0.05)} className="animate-hero-text text-4xl font-black tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.75)] md:text-7xl">{primaryTitle}</h1>
          <p style={heroDelay(0.18)} className="animate-hero-text mt-3 text-base font-semibold text-brand drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)] md:text-lg">{complexLabel}</p>
          <p style={heroDelay(0.28)} className="animate-hero-text mt-1 text-sm text-brand/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)] md:text-base">{districtLine}</p>
          <div style={heroDelay(0.42)} className="animate-hero-text mt-7 grid grid-cols-2 gap-2.5 text-start md:grid-cols-4 md:gap-3">
            <HeroMetric label={t("total_units")} value={counts.total} />
            <HeroMetric label={trUnitStatus("متاح", lang)} value={counts.available} tone="brand" />
            <HeroMetric label={trUnitStatus("محجوز", lang)} value={counts.reserved} />
            <HeroMetric label={trUnitStatus("مباع", lang)} value={counts.sold} />
          </div>
          {startingPrice !== null && (
            <p style={heroDelay(0.6)} className="animate-hero-text mt-4 text-sm font-bold text-brand md:text-base">{t("prices_from", { price: formatNumber(startingPrice) })}</p>
          )}
        </div>
      </header>

      {units.length > 0 && (
        <UnitsToolbar
          search={search_}
          onSearch={setSearch}
          status={statusFilter}
          onStatus={setStatusFilter}
          sort={sort}
          onSort={setSort}
          counts={{ متاح: counts.available, محجوز: counts.reserved, مباع: counts.sold, "غير متاح": counts.unavailable }}
          floorValues={floorValues}
          floor={floorFilter}
          onFloor={setFloorFilter}
          roomValues={roomValues}
          rooms={roomsFilter}
          onRooms={setRoomsFilter}
          resultCount={visible.length}
          total={counts.total}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
          view={view}
          onView={setView}
        />
      )}

      <main className="mx-auto mt-6 max-w-7xl animate-fade-in-up px-3 pb-24 sm:px-6">
        {units.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-muted-foreground">{t("no_units")}</div>
        ) : visible.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-muted-foreground">{t("no_match")}</div>
        ) : view === "table" ? (
          isMobile ? <MobileUnitsTable units={visible} columns={publicColumns} onOpen={openUnit} /> : <UnitsTable units={visible} columns={publicColumns} onOpen={openUnit} />
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((unit) => <UnitCard key={unit.id} unit={unit} columns={publicColumns} onOpen={() => openUnit(unit)} />)}
          </div>
        )}
      </main>

      <section className="mx-auto max-w-7xl animate-fade-in-up px-6">
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-start text-xs leading-7 text-amber-900 sm:text-sm">
          • {validityText}.<br />
          • {t("note_estimates")}
        </div>
      </section>

      <section ref={contactRef} id="contact" className="mt-10 animate-fade-in-up border-t border-border bg-muted/40">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <h2 className="text-center text-xl font-bold text-navy">{t("contact_title")}</h2>
          <div className="mx-auto mb-6 mt-2 h-0.5 w-16 rounded-full bg-brand" />
          <div className="space-y-3">
            <ContactRow label={t("unified_number")} phone={UNIFIED_PHONE} waText={projectMessage} highlight />
            {CONTACT_PHONES.map((phone, index) => <ContactRow key={phone} label={index === 0 ? t("booking") : "\u00A0"} phone={phone} waText={projectMessage} />)}
          </div>
        </div>
      </section>

      {(active || sheetUsed) && (
        <Suspense fallback={null}>
          <UnitDetailsSheet unit={active} units={visible} columns={columns} project={project} onClose={closeUnit} onNavigate={openUnit} />
        </Suspense>
      )}
      <MobileContactBar phone={toIntl(UNIFIED_PHONE)} whatsappHref={waHref(UNIFIED_PHONE, projectMessage)} hidden={!!active || contactVisible} />
    </div>
  );
}

function HeroMetric({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "brand" }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.18)] backdrop-blur-md">
      <div className="mb-1 text-[11px] text-white/55">{label}</div>
      <div className={`text-2xl font-black tabular-nums md:text-3xl ${tone === "brand" ? "text-brand" : "text-white"}`}>{value}</div>
    </div>
  );
}

function ContactRow({ label, phone, waText, highlight }: { label: string; phone: string; waText?: string; highlight?: boolean }) {
  const { t } = useI18n();
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${highlight ? "border-brand/40 bg-brand/5" : "border-border bg-card"}`}>
      <div className="min-w-0 text-start">
        <div className="mb-0.5 text-[11px] text-muted-foreground">{label}</div>
        <div className="text-lg font-bold tracking-wider sm:text-xl" dir="ltr">{phone}</div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <a href={telHref(phone)} className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-brand/40 px-4 text-sm font-medium text-brand transition hover:bg-brand/10"><Phone className="h-4 w-4" /> {t("call")}</a>
        <a href={waHref(phone, waText)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-emerald-100 px-4 text-sm font-medium text-emerald-700 transition hover:bg-emerald-200"><MessageCircle className="h-4 w-4" /> {t("whatsapp")}</a>
      </div>
    </div>
  );
}
