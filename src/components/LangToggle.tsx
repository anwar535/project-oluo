import { useLocation, useNavigate } from "@tanstack/react-router";
import { useI18n, writeLangCookie } from "@/lib/lang";

/** Pill that switches Arabic/English, keeps every other URL parameter and remembers the choice. */
export function LangToggle({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { lang, t } = useI18n();
  const other = lang === "en" ? "ar" : "en";
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.searchStr);
  params.set("lang", other);
  return (
    <a
      href={`${location.pathname}?${params.toString()}`}
      lang={other}
      aria-label={t("lang_switch_aria")}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        writeLangCookie(other);
        void navigate({ to: ".", search: (previous) => ({ ...previous, lang: other }), replace: true, resetScroll: false });
      }}
      className={`inline-flex items-center rounded-full border text-xs font-bold transition ${light ? "h-7 border-border px-3 text-foreground hover:bg-muted" : "h-9 border-white/25 bg-white/10 px-3.5 text-white backdrop-blur-md hover:bg-white/20"} ${className}`}
    >
      {t("lang_switch")}
    </a>
  );
}
