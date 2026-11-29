import type { Locale } from "./types";
import { PLURALS, UI, type PluralKey, type UiKey } from "./ui";

type Params = Record<string, string | number>;
const fill = (s: string, p?: Params) => (p ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in p ? String(p[k]) : m)) : s);

export function ui(key: UiKey, l: Locale, params?: Params): string {
  return fill(UI[key][l], params);
}

export function plural(key: PluralKey, n: number, l: Locale, params?: Params): string {
  const forms = PLURALS[key][l] as readonly string[];
  const i = l === "cs" ? (n === 1 ? 0 : n >= 2 && n <= 4 ? 1 : 2) : n === 1 ? 0 : 1;
  return fill(forms[i]!, { n, ...params });
}
