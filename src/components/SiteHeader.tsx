import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";
import { LangToggle } from "@/components/LangToggle";
import { langSearch, useI18n } from "@/lib/lang";

type Account = "unknown" | "guest" | "user" | "admin";

/** Checks the session once the page is idle so the sign-in code never delays the first paint. */
function useAccount() {
  const [account, setAccount] = useState<Account>("unknown");
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return void (!cancelled && setAccount("guest"));
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").maybeSingle();
      if (!cancelled) setAccount(data ? "admin" : "user");
    };
    const timer = window.setTimeout(() => void check().catch(() => !cancelled && setAccount("guest")), 1500);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, []);
  return account;
}

export function SiteHeader({ langToggle = false }: { langToggle?: boolean }) {
  const account = useAccount();
  const { lang, t } = useI18n();
  const linkClass = "px-3 py-2 rounded-md hover:bg-white/5 hover:text-brand transition-colors sm:px-4";
  return (
    <header className="bg-navy text-navy-foreground sticky top-0 z-30 border-b border-white/5">
      <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between gap-3 sm:px-6 sm:gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <img src={logo} alt={t("brand")} width={43} height={48} className="h-12 w-auto" />
          <div className="leading-tight text-start hidden sm:block">
            <div className="text-lg font-bold text-brand">{t("brand")}</div>
            <div className="text-[10px] tracking-[0.25em] text-brand/70">OLUO REAL ESTATE</div>
          </div>
        </div>

        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link to="/" search={langSearch(lang)} className={linkClass} activeOptions={{ exact: true, includeSearch: false }} activeProps={{ className: "text-brand bg-white/5" }}>
            {t("nav_home")}
          </Link>
          {account === "admin" && (
            <Link to="/admin" className={linkClass} activeProps={{ className: "text-brand bg-white/5" }}>{t("nav_admin")}</Link>
          )}
          {(account === "guest" || account === "unknown") && (
            <Link to="/login" className={`${linkClass} text-brand/70 hover:text-brand/70`}>{t("nav_login")}</Link>
          )}
          {langToggle && <LangToggle />}
        </nav>
      </div>
    </header>
  );
}
