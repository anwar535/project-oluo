// Resolves the visitor language and device hint identically on the server and in the browser.
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie, getRequestHeader } from "@tanstack/react-start/server";
import { getRouteApi } from "@tanstack/react-router";
import { dirOf, parseLang, translator, type Lang } from "@/lib/i18n";

const readLangCookie = createIsomorphicFn()
  .server(() => getCookie("lang"))
  .client(() => document.cookie.match(/(?:^|;\s*)lang=(ar|en)/)?.[1]);

/** First render guess for the phone layout; the browser corrects it from the real viewport. */
export const requestIsMobile = createIsomorphicFn()
  .server(() => /Mobi|Android|iPhone|iPod/i.test(getRequestHeader("user-agent") ?? ""))
  .client(() => window.matchMedia("(max-width: 767px)").matches);

/** `?lang=` wins, then the cookie, then Arabic. The admin area stays Arabic. */
export function resolveLang(pathname: string, param: unknown): Lang {
  if (/^\/(admin|login)(\/|$)/.test(pathname)) return "ar";
  return parseLang(param) ?? parseLang(readLangCookie()) ?? "ar";
}

/** Search params for in-app links: carry the language only when it differs from the Arabic default. */
export const langSearch = (lang: Lang) => (lang === "en" ? { lang } : {});

// SameSite=None keeps the cookie inside the embedded preview as well.
export const writeLangCookie = (lang: Lang) => {
  document.cookie = `lang=${lang}; path=/; max-age=31536000; SameSite=None; Secure`;
};

const translators = { ar: translator("ar"), en: translator("en") };
const rootApi = getRouteApi("__root__");
export function useI18n() {
  const lang = rootApi.useRouteContext({ select: (context) => (context as { lang?: Lang }).lang ?? "ar" });
  return { lang, t: translators[lang], dir: dirOf(lang) } as const;
}
