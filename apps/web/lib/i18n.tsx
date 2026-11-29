"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  CATEGORIES, type CategoryId, type Question,
} from "@sonora/blueprint";
import {
  HTML_LANG, STORAGE_KEY, categoryQuestion, categoryTitle, detectLocale, isLocale, plural, translateMessage, ui,
  type Locale, type PluralKey, type UiKey,
} from "@sonora/i18n";

type Params = Record<string, string | number>;
export interface I18n {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** UI string by key. */
  t: (key: UiKey, params?: Params) => string;
  /** Plural UI string (Czech has three forms). */
  tp: (key: PluralKey, n: number, params?: Params) => string;
  /** Engine text (messages, reasons, QC, notes, errors) translated for display. The engine stays English. */
  m: (text: string | null | undefined) => string;
  /** Category title by id. */
  cat: (id: CategoryId) => string;
}

const Ctx = createContext<I18n | null>(null);

/**
 * The server and the static HTML render English; on mount the stored choice (or a Czech/German
 * browser language) is applied. Only display text changes — the SUNO prompt is always English.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); } catch { /* storage blocked */ }
    setLocaleState(detectLocale(stored, navigator.languages ?? [navigator.language]));
  }, []);
  useEffect(() => { document.documentElement.lang = HTML_LANG[locale]; }, [locale]);
  const setLocale = useCallback((l: Locale) => {
    if (!isLocale(l)) return;
    try { window.localStorage.setItem(STORAGE_KEY, l); } catch { /* storage blocked */ }
    setLocaleState(l);
  }, []);
  const value = useMemo<I18n>(() => ({
    locale,
    setLocale,
    t: (key, params) => ui(key, locale, params),
    tp: (key, n, params) => plural(key, n, locale, params),
    m: (text) => translateMessage(text, locale),
    cat: (id) => categoryTitle(id, locale),
  }), [locale, setLocale]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside <I18nProvider>.");
  return v;
}

/** The question text shown on the card, localised by category; refinement wording falls back to message translation. */
export function questionPrompt(q: Question, l: Locale): string {
  if (l === "en") return q.prompt;
  const c = CATEGORIES[q.category];
  if (q.prompt === c.referenceQuestion) return categoryQuestion(q.category, l, true);
  if (q.prompt === c.question) return categoryQuestion(q.category, l);
  return translateMessage(q.prompt, l);
}
