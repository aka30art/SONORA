export const LOCALES = ["en", "cs", "de"] as const;
export type Locale = (typeof LOCALES)[number];

/** One string in every supported language. */
export interface Tri { en: string; cs: string; de: string }

/** Display copy for one catalogue option, looked up by option id. */
export interface OptionCopy {
  label: Tri;
  /** Beginner-friendly explanation shown on the option card (about two short sentences). */
  summary: Tri;
  /** Translation of the track example's "what it demonstrates" phrase, where the option has one. */
  demonstrates?: Tri;
}

export const isLocale = (x: unknown): x is Locale => typeof x === "string" && (LOCALES as readonly string[]).includes(x);
