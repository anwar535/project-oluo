import { useLocation, useNavigate } from "@tanstack/react-router";
import { useI18n, writeLangCookie } from "@/lib/lang";

/** Pill that switches Arabic/English, keeps every other URL parameter and remembers the choice. */
export function LangToggle({ className = "" }: { className?: string }) {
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
      className={`inline-flex h-9 items-center rounded-full border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 ${className}`}
    >
      {t("lang_switch")}
    </a>
  );
}
