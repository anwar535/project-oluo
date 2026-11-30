import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { SiteHeader } from "@/components/SiteHeader";
import { TiltCard } from "@/components/TiltCard";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { ProjectsCinematicShowcase, type ShowcaseProject } from "@/components/ProjectsCinematicShowcase";
import { driveSized } from "@/components/project/unit-utils";
import { dict, langUrl, projectText, trProjectStatus } from "@/lib/i18n";
import { langSearch, useI18n } from "@/lib/lang";
import { homeQuery } from "@/lib/public-data.functions";
import { PROJECT_STATUSES } from "@/lib/types";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => ({
    projects: await context.queryClient.ensureQueryData(homeQuery()),
    loadedAt: Date.now(),
    lang: context.lang,
  }),
  head: ({ loaderData }) => {
    const lang = loaderData?.lang ?? "ar";
    const title = dict[lang].home_meta_title;
    const description = dict[lang].home_meta_desc;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: langUrl("/", lang) },
        { property: "og:locale", content: lang === "en" ? "en_US" : "ar_SA" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "canonical", href: langUrl("/", lang) },
        { rel: "alternate", hrefLang: "ar", href: langUrl("/", "ar") },
        { rel: "alternate", hrefLang: "en", href: langUrl("/", "en") },
        { rel: "alternate", hrefLang: "x-default", href: langUrl("/", "ar") },
      ],
    };
  },
  component: HomePage,
  errorComponent: () => <HomeMessage />,
  notFoundComponent: () => <HomeMessage />,
});

function HomeMessage() {
  const { t } = useI18n();
  return <div className="p-10 text-center text-muted-foreground">{t("load_error")}</div>;
}

const FILTERS = ["الكل", ...PROJECT_STATUSES] as const;
const SHOWCASE_LIMIT = 5;

function HomePage() {
  const loaded = Route.useLoaderData();
  const { lang, t } = useI18n();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("الكل");
  const { data: projects } = useQuery({ ...homeQuery(), initialData: loaded.projects, initialDataUpdatedAt: loaded.loadedAt });

  const visible = projects.filter((p) => (filter === "الكل" ? true : p.status === filter));
  const showcase = projects.filter((p) => p.status !== "مُباع بالكامل").slice(0, SHOWCASE_LIMIT);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader langToggle />

      <section className="mx-auto max-w-7xl px-6 pt-12 pb-6 text-center">
        <p className="text-brand uppercase tracking-[0.35em] text-xs mb-3">OLUO PROJECTS</p>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-navy">{t("home_title")}</h1>
        <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{t("home_intro")}</p>
      </section>

      {showcase.length > 0 && <ProjectsCinematicShowcase projects={showcase} />}

      <div className="mx-auto max-w-7xl px-6 mt-10 flex flex-wrap gap-2 justify-center">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`px-4 py-2 rounded-full text-sm transition-colors border ${
              filter === f ? "bg-navy text-navy-foreground border-navy" : "bg-card text-foreground border-border hover:border-brand"
            }`}
          >
            {f === "الكل" ? t("filter_all") : trProjectStatus(f, lang)}
          </button>
        ))}
      </div>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
        </div>
      </main>
    </div>
  );
}

function ProjectCard({ project, index }: { project: ShowcaseProject; index: number }) {
  const { lang, t } = useI18n();
  const hasPrice = project.minPrice !== null;
  const hasArea = project.minArea !== null;
  const name = projectText(project, "name", lang);
  const district = projectText(project, "district", lang);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: Math.min(index, 6) * 0.05, ease: [0.16, 1, 0.3, 1] }}
    >
      <TiltCard className="h-full">
        <Link
          to="/projects/$slug"
          params={{ slug: project.slug }}
          search={langSearch(lang)}
          className="group block h-full bg-card border border-border rounded-2xl overflow-hidden hover:border-brand hover:shadow-xl transition-[border-color,box-shadow] [transform-style:preserve-3d]"
        >
          <div className="aspect-[4/3] relative overflow-hidden bg-muted">
            {project.cover_image && (
              <img
                src={driveSized(project.cover_image, 1200)}
                alt={name}
                width={800}
                height={600}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                decoding="async"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <span className={statusBadge(project.status)}>{trProjectStatus(project.status, lang)}</span>

            {(hasPrice || hasArea) && (
              <div className="absolute inset-x-0 bottom-0 px-4 pb-3 flex items-end justify-between gap-3 text-white">
                {hasArea && (
                  <div>
                    <div className="text-[10px] text-white/60">{t("area")}</div>
                    <div className="text-lg font-black tabular-nums" dir="ltr">
                      <AnimatedNumber value={project.maxArea ?? project.minArea!} active duration={1.1} />
                      <span className="text-xs font-medium opacity-70"> {t("sqm")}</span>
                    </div>
                  </div>
                )}
                {hasPrice && (
                  <div className="text-end">
                    <div className="text-[10px] text-white/60">{t("from")}</div>
                    <div className="text-lg font-black tabular-nums text-brand" dir="ltr">
                      <AnimatedNumber value={project.minPrice!} active duration={1.1} />
                      <span className="text-xs font-medium opacity-80"> {t("sar")}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="p-5 text-start">
            <p className="text-xs text-brand mb-1">{projectText(project, "type", lang)}</p>
            <h3 className="text-xl font-bold text-navy">{name}</h3>
            {district && <p className="text-sm text-muted-foreground mt-1">{district}</p>}
            <div className="mt-4 pt-3 border-t border-border text-sm text-brand flex items-center justify-between">
              <span>{t("view_details")} {t("arrow")}</span>
              {project.availableCount > 0 && (
                <span className="text-[11px] text-muted-foreground">{t("units_available", { n: project.availableCount })}</span>
              )}
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}

function statusBadge(status: string) {
  const color =
    status === "متاح للبيع" ? "bg-emerald-600" : status === "البيع على الخارطة" ? "bg-blue-600" : status === "قريباً" ? "bg-amber-600" : "bg-stone-600";
  return `absolute top-3 start-3 px-3 py-1 rounded-full text-white text-xs z-10 ${color}`;
}
