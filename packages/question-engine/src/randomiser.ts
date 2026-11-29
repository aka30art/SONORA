import { CATEGORIES, CATEGORY_IDS, type CategoryId, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "./catalogue";
import { FAMILIES, type CatalogueOption, type Family } from "./catalogue-types";

/**
 * RANDOMISER — fills every department (blueprint category) that is not already locked.
 *
 * perfect  — identity seed (main genre + a sub-genre that sits under it, or the locked identity),
 *            then every other department from options tagged for the seed's families
 *            (`defines` → `families`), falling back to universal options; declared conflicts
 *            are excluded. The engine re-rolls (deterministically) until Quality Control raises
 *            no warnings, so the result is coherent by the catalogue's own rules.
 * surprise — the same seed; half of the departments it fills (rounded) are "unusual": they are
 *            drawn from ONE contrast family that the seed does not belong to, so the unusual half
 *            is itself one idiom rather than noise. Which departments are unusual is a seeded
 *            shuffle of the eligible ones (never Main Genre, Sub-Genre or Final Direction).
 *            Declared conflicts are still excluded.
 * chaos    — every department independently uniform-random over its whole catalogue, including
 *            a sub-genre from any main genre. No families, no conflicts, no QC re-roll.
 *
 * Same state + mode + seed → same plan (mulberry32 PRNG).
 */
export type RandomiserMode = "perfect" | "surprise" | "chaos";
export const RANDOMISER_MODES: readonly RandomiserMode[] = ["perfect", "surprise", "chaos"];

/** How many options each department receives (clipped to the category's own maximum). */
export const RANDOM_SHAPE: Record<CategoryId, number> = {
  genre: 1, subgenre: 1, atmosphere: 2, melodicIdentity: 1, instrumentation: 2, drums: 3, bass: 2,
  melodicArrangement: 1, tempo: 1, harmony: 1, productionAesthetic: 1, soundDesign: 3, arrangement: 3,
  energy: 1, mixing: 2, finalDirection: 2,
};

const INSTRUMENTAL = "f-instrumental-only";
const IDENTITY: CategoryId[] = ["genre", "subgenre"];
const NEVER_UNUSUAL: CategoryId[] = ["genre", "subgenre", "finalDirection"];

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface RandomPick {
  category: CategoryId;
  optionIds: string[];
  /** Surprise only: drawn from the contrast family on purpose. */
  unusual: boolean;
}

export interface RandomPlan {
  mode: RandomiserMode;
  seed: number;
  /** Families of the identity seed (main + sub-genre). */
  families: Family[];
  /** Surprise only: the one family the unusual half borrows from. */
  contrast?: Family;
  picks: RandomPick[];
  /** Locked before the randomiser ran; left untouched. */
  kept: CategoryId[];
  /** Departments with no suitable option in the catalogue (left open). */
  unfilled: CategoryId[];
}

const lockedIds = (s: SessionState, c: CategoryId) => (s.fields[c].state === "locked" ? s.fields[c].value?.selections.map((x) => x.optionId) ?? [] : []);
const countFor = (c: CategoryId) => {
  const sel = CATEGORIES[c].selection;
  return Math.min(RANDOM_SHAPE[c], sel.kind === "single" ? 1 : sel.max);
};

function shuffle<T>(xs: readonly T[], r: () => number): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

function definesOf(ids: readonly string[]): Family[] {
  const out = new Set<Family>();
  for (const id of ids) findCatalogueOption(id)?.option.defines?.forEach((f) => out.add(f));
  return [...out];
}

function clashes(o: CatalogueOption, chosen: ReadonlySet<string>): boolean {
  if (o.conflicts?.some((c) => chosen.has(c))) return true;
  for (const id of chosen) if (findCatalogueOption(id)?.option.conflicts?.includes(o.id)) return true;
  return false;
}

/** Take up to n distinct options from the pool in seeded order, skipping declared clashes unless `wild`. */
function take(pool: readonly CatalogueOption[], n: number, r: () => number, chosen: Set<string>, wild: boolean, first: string[] = []): string[] {
  const out: string[] = [];
  for (const id of first) if (out.length < n && !chosen.has(id)) { out.push(id); chosen.add(id); }
  for (const o of shuffle(pool, r)) {
    if (out.length >= n) break;
    if (chosen.has(o.id) || (!wild && clashes(o, chosen))) continue;
    out.push(o.id); chosen.add(o.id);
  }
  return out;
}

const inFamily = (o: CatalogueOption, fams: readonly Family[]) => !!o.families?.some((f) => fams.includes(f));
const universal = (o: CatalogueOption) => !o.families?.length;

/**
 * Coherent pool, in tiers, most specific first:
 *   1. options tagged only with the sub-genre's own families,
 *   2. options tagged only with the seed's families (main + sub),
 *   3. options that share a sub-genre family but also belong elsewhere,
 *   4. options that share any seed family,
 *   5. universal options (no family tag).
 * Tiers accumulate until the pool holds at least n + 1 options, so there is still a choice.
 */
function coherentPool(c: CategoryId, primary: readonly Family[], fams: readonly Family[], n: number): CatalogueOption[] {
  const opts = CATALOGUE[c];
  const pure = (fs: readonly Family[]) => (o: CatalogueOption) => inFamily(o, fs) && o.families!.every((f) => fs.includes(f));
  const tiers = [pure(primary), pure(fams), (o: CatalogueOption) => inFamily(o, primary), (o: CatalogueOption) => inFamily(o, fams), universal];
  const out: CatalogueOption[] = [];
  for (const t of tiers) {
    for (const o of opts) if (t(o) && !out.includes(o)) out.push(o);
    if (out.length > n) break;
  }
  return out;
}

/** Seed for re-roll k of a base seed (k = 0 is the base seed itself). */
export function rerollSeed(seed: number, k: number): number {
  return k === 0 ? seed >>> 0 : Math.floor(mulberry32((seed ^ Math.imul(k, 0x9e3779b9)) >>> 0)() * 4294967296) >>> 0;
}

/** Unusual pool: options of the contrast family that do not belong to the seed's families. */
function unusualPool(c: CategoryId, fams: readonly Family[], contrast: Family): CatalogueOption[] {
  const opts = CATALOGUE[c].filter((o) => o.families?.length && !inFamily(o, fams));
  const fromContrast = opts.filter((o) => o.families!.includes(contrast));
  return fromContrast.length ? fromContrast : opts;
}

export function randomiseBlueprint(s: SessionState, mode: RandomiserMode, seed: number): RandomPlan {
  const r = mulberry32(seed);
  const kept = CATEGORY_IDS.filter((c) => s.fields[c].state === "locked");
  const chosen = new Set<string>(kept.flatMap((c) => lockedIds(s, c)));
  const picks: RandomPick[] = [];
  const unfilled: CategoryId[] = [];
  const wild = mode === "chaos";
  const add = (category: CategoryId, optionIds: string[], unusual = false) => {
    if (optionIds.length) picks.push({ category, optionIds, unusual });
    else unfilled.push(category);
  };

  // 1. Identity seed.
  let mains = lockedIds(s, "genre");
  if (!kept.includes("genre")) {
    mains = take(CATALOGUE.genre, countFor("genre"), r, chosen, true);
    add("genre", mains);
  }
  if (!kept.includes("subgenre")) {
    const subs = CATALOGUE.subgenre;
    let pool: readonly CatalogueOption[] = subs;
    if (!wild) {
      const under = subs.filter((o) => o.mains?.some((m) => mains.includes(m)));
      const mainFams = definesOf(mains);
      pool = under.length ? under : subs.filter((o) => o.defines?.some((f) => mainFams.includes(f)));
      if (!pool.length) pool = subs;
    }
    add("subgenre", take(pool, countFor("subgenre"), r, chosen, true));
  }
  const identityIds = IDENTITY.flatMap((c) => (kept.includes(c) ? lockedIds(s, c) : picks.find((p) => p.category === c)?.optionIds ?? []));
  const families = definesOf(identityIds);
  const subFamilies = definesOf(kept.includes("subgenre") ? lockedIds(s, "subgenre") : picks.find((p) => p.category === "subgenre")?.optionIds ?? []);
  const primary = subFamilies.length ? subFamilies : families;

  // 2. Which departments are unusual (Surprise), and the one family they borrow from.
  const rest = CATEGORY_IDS.filter((c) => !IDENTITY.includes(c) && !kept.includes(c));
  let unusual = new Set<CategoryId>();
  let contrast: Family | undefined;
  if (mode === "surprise") {
    const filled = rest.length + IDENTITY.filter((c) => !kept.includes(c)).length;
    const eligible = rest.filter((c) => !NEVER_UNUSUAL.includes(c));
    const target = Math.min(eligible.length, Math.round(filled / 2));
    unusual = new Set(shuffle(eligible, r).slice(0, target));
    const others = FAMILIES.filter((f) => !families.includes(f));
    const coverage = (f: Family) => [...unusual].filter((c) => CATALOGUE[c].some((o) => o.families?.includes(f) && !inFamily(o, families))).length;
    const best = Math.max(0, ...others.map(coverage));
    const strong = others.filter((f) => coverage(f) >= Math.max(1, Math.ceil(best * 0.75)));
    contrast = strong.length ? strong[Math.floor(r() * strong.length)] : others[0];
  }

  // 3. Every other department.
  for (const c of rest) {
    const n = countFor(c);
    if (wild) { add(c, take(CATALOGUE[c], n, r, chosen, true)); continue; }
    const odd = unusual.has(c) && contrast;
    const first = c === "finalDirection" && CATALOGUE.finalDirection.some((o) => o.id === INSTRUMENTAL) && !clashes(findCatalogueOption(INSTRUMENTAL)!.option, chosen) ? [INSTRUMENTAL] : [];
    const ids = odd ? take(unusualPool(c, families, contrast!), n, r, chosen, false) : [];
    // An unusual department with nothing usable falls back to the coherent pool (and is reported as coherent).
    if (ids.length) add(c, ids, true);
    else add(c, take(coherentPool(c, primary, families, n), n, r, chosen, false, first));
  }

  return { mode, seed, families, ...(contrast ? { contrast } : {}), picks, kept, unfilled };
}

/** English display names for families (used in engine messages; translated in @sonora/i18n). */
export const FAMILY_LABEL: Record<Family, string> = {
  trap: "trap", drill: "drill", boombap: "boom bap", lofi: "lo-fi", rnb: "R&B", pop: "pop", house: "house", dnb: "drum & bass",
  synthwave: "synthwave", afro: "Afro", cinematic: "cinematic", ambient: "ambient", organic: "organic", experimental: "experimental",
  techno: "techno", garage: "garage", reggae: "reggae", latin: "Latin", jazz: "jazz", funk: "funk", rock: "rock", folk: "folk", gospel: "gospel",
};

/** Opposing option tags. Perfect re-rolls until no picked pair carries one of these oppositions. */
export const OPPOSED_TAGS: readonly [string, string][] = [["slow", "fast"], ["soft", "aggressive"], ["calm", "aggressive"], ["dark", "bright"], ["halftime", "fast"]];

/** Number of opposed tag pairs among the given option ids (each opposition counted once). */
export function tagClashes(ids: readonly string[]): number {
  const tags = new Set(ids.flatMap((id) => findCatalogueOption(id)?.option.tags ?? []));
  return OPPOSED_TAGS.filter(([a, b]) => tags.has(a) && tags.has(b)).length;
}
