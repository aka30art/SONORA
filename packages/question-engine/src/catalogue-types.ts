import type { CategoryId } from "@sonora/blueprint";

/** Genre families used to rank options and score categories. */
export type Family =
  | "trap" | "drill" | "boombap" | "lofi" | "rnb" | "pop" | "house" | "dnb"
  | "synthwave" | "afro" | "cinematic" | "ambient" | "organic" | "experimental"
  | "techno" | "garage" | "reggae" | "latin" | "jazz" | "funk" | "rock" | "folk" | "gospel";

export const FAMILIES: readonly Family[] = [
  "trap", "drill", "boombap", "lofi", "rnb", "pop", "house", "dnb", "synthwave", "afro", "cinematic", "ambient", "organic", "experimental",
  "techno", "garage", "reggae", "latin", "jazz", "funk", "rock", "folk", "gospel",
];

export interface CatalogueOption {
  id: string;
  label: string;
  meaning: string;
  clause: string;
  short: string;
  /** Families this option suits best. Empty = universal. */
  families?: Family[];
  /** Main and sub-genre options only: families this genre belongs to. */
  defines?: Family[];
  /** Sub-genre options only: the main genres (mg-* ids) this sub-genre sits under. */
  mains?: string[];
  /** Semantic tags used by Quality Control and settings recommendations. */
  tags?: string[];
  /** Option ids (any category) that musically contradict this one. */
  conflicts?: string[];
  example?: { track: string; demonstrates: string };
}

export type Catalogue = Readonly<Record<CategoryId, readonly CatalogueOption[]>>;
