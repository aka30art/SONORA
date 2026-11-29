import { isLocale, type Locale } from "./types";

export const STORAGE_KEY = "sonora:locale";
export const HTML_LANG: Readonly<Record<Locale, string>> = { en: "en-GB", cs: "cs", de: "de" };
/** Shown in the switcher: each language in its own name. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = { en: "English", cs: "Čeština", de: "Deutsch" };

/** Stored choice first; otherwise the browser language if it is Czech or German; otherwise English. */
export function detectLocale(stored: string | null | undefined, browserLanguages: readonly string[] = []): Locale {
  if (isLocale(stored)) return stored;
  for (const lang of browserLanguages) {
    const base = lang.toLowerCase().split("-")[0];
    if (base === "cs" || base === "de" || base === "en") return base as Locale;
  }
  return "en";
}
