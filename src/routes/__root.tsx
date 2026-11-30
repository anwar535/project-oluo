import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import { useEffect } from "react";
import appCss from "../styles.css?url";
import { parseLang, type Lang } from "@/lib/i18n";
import { langSearch, resolveLang, useI18n, writeLangCookie } from "@/lib/lang";

function NotFoundComponent() {
  const { lang, t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("nf_title")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("nf_text")}</p>
        <div className="mt-6">
          <Link to="/" search={langSearch(lang)} className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
            {t("go_home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("err_title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("err_text")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("retry")}
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
            {t("go_home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  validateSearch: (search: Record<string, unknown>): { lang?: Lang } => {
    const lang = parseLang(search["lang"]);
    return lang ? { lang } : {};
  },
  beforeLoad: ({ search, location }) => ({ lang: resolveLang(location.pathname, search.lang) }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes" },
      { title: "Oluo Project" },
      { name: "description", content: "Project Showcase Creator displays project details, floor plans, and pricing, syncing automatically with Google Sheets." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Oluo Project" },
      { property: "og:description", content: "Project Showcase Creator displays project details, floor plans, and pricing, syncing automatically with Google Sheets." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "Oluo Project" },
      { name: "twitter:description", content: "Project Showcase Creator displays project details, floor plans, and pricing, syncing automatically with Google Sheets." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/10e38c94-e076-42f6-99c5-7be6bd14e43f/id-preview-be9d9d6a--081146dd-e7d0-497b-afaa-85222ece7a16.lovable.app-1780391856933.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/10e38c94-e076-42f6-99c5-7be6bd14e43f/id-preview-be9d9d6a--081146dd-e7d0-497b-afaa-85222ece7a16.lovable.app-1780391856933.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  const { lang, dir } = useI18n();
  return (
    <html lang={lang} dir={dir}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { lang } = Route.useSearch();
  // An explicit ?lang= choice is remembered for the next visit.
  useEffect(() => { if (lang) writeLangCookie(lang); }, [lang]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
