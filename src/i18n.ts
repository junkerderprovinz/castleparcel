// The page's language: a choice stored in the fd_lang cookie wins, then the
// browser's languages, then English. Every text reads the language through
// this module, so a switch redraws the page.
import { regionLocale } from "@glimstone/core";
import { reactive } from "vue";
import { COOKIE, resolveLanguage, writeLanguageCookie } from "@/lib/i18n/detect";
import { DEFAULT_LANGUAGE, isRtl, LANGUAGES, localeOf, SUPPORTED } from "@/lib/i18n/languages";
import { tables, type Table } from "@/lib/i18n/locales/index";
import { plural as pluralIn, translate, type Params } from "@/lib/i18n/translate";
import { prefs } from "@/src/prefs";

function storedLanguage(): string | null {
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  return match ? decodeURIComponent(match.slice(COOKIE.length + 1)) : null;
}

const browserTags = (): string[] => (navigator.languages?.length ? [...navigator.languages] : [navigator.language]);

export function browserLanguage(): string {
  return resolveLanguage(browserTags(), SUPPORTED, DEFAULT_LANGUAGE);
}

const state = reactive({ lang: resolveLanguage([storedLanguage() ?? "", browserLanguage()], SUPPORTED, DEFAULT_LANGUAGE) });

function show(code: string) {
  document.documentElement.lang = code;
  document.documentElement.dir = isRtl(code) ? "rtl" : "ltr";
}
show(state.lang);

export function setLanguage(code: string) {
  state.lang = code;
  writeLanguageCookie(code);
  show(code);
}

export const language = () => state.lang;
/** The locale a language writes in before a region moves it, such as en-GB for English. */
export const ownLocale = () => localeOf(state.lang);
// Dates and numbers follow a picked region, else the first browser tag in the page's language that names one.
export const locale = () => regionLocale(ownLocale(), prefs.region, browserTags());
export const languages = () => LANGUAGES;

export const t = (key: string, params?: Params) => translate(state.lang, key, params);
export const plural = (n: number, key: string, params?: Params) => pluralIn(state.lang, n, key, params);
export const num = (n: number, options?: Intl.NumberFormatOptions) => n.toLocaleString(locale(), options);

/** The forms of a counted text by plural category, for parts that pick the form themselves. */
export function forms(key: string): Record<string, string> {
  for (const code of [state.lang, DEFAULT_LANGUAGE]) {
    let at: string | Table | undefined = tables[code];
    for (const part of key.split(".")) at = typeof at === "object" ? at[part] : undefined;
    if (typeof at === "object") return at as Record<string, string>;
  }
  return { other: key };
}
