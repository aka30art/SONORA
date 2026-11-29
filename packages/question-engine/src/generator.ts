import { CATEGORIES, type CategoryId, type Question, type QuestionOption, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "./catalogue";
import type { CatalogueOption } from "./catalogue-types";
import { effectiveValue, familiesFromText, familyScore, selectedOptionIds, sessionFamilies } from "./context";
import { assertValidOptionSet, withManualOption } from "./validator";

export const MAX_OPTIONS_SHOWN = 16;

export function toQuestionOption(o: CatalogueOption): QuestionOption {
  return { id: o.id, kind: "option", label: o.label, meaning: o.meaning, clause: o.clause, short: o.short, ...(o.example ? { example: o.example } : {}) };
}

/** Option ids that contradict a locked decision. */
export function conflictingIds(s: SessionState): Set<string> {
  const out = new Set<string>();
  for (const id of selectedOptionIds(s, false)) {
    const hit = findCatalogueOption(id);
    hit?.option.conflicts?.forEach((c) => out.add(c));
  }
  // Symmetric: options whose own conflict list names a locked option.
  const locked = new Set(selectedOptionIds(s, false));
  for (const opts of Object.values(CATALOGUE)) for (const o of opts) if (o.conflicts?.some((c) => locked.has(c))) out.add(o.id);
  return out;
}

/** Main genres the sub-genre question should draw from: locked, pending or proposed picks, else words in Other text. */
export function effectiveMains(s: SessionState): string[] {
  const v = effectiveValue(s, "genre") ?? s.fields.genre.recommendation?.value ?? null;
  const ids = (v?.selections ?? []).map((x) => x.optionId).filter((id) => CATALOGUE.genre.some((g) => g.id === id));
  if (ids.length) return ids;
  const text = v?.manual?.text ?? "";
  if (!text) return [];
  const fams = familiesFromText(text);
  return CATALOGUE.genre.filter((g) => g.defines?.[0] && fams.includes(g.defines[0])).map((g) => g.id);
}

/** Interleave lists so the first page spans every list (round robin, first appearance wins). */
function interleave<T extends { id: string }>(lists: T[][]): T[] {
  const out: T[] = [], seen = new Set<string>();
  const at = lists.map(() => 0);
  for (let more = true; more;) {
    more = false;
    lists.forEach((l, k) => {
      while (at[k]! < l.length && seen.has(l[at[k]!]!.id)) at[k]!++;
      const x = l[at[k]!];
      if (x) { seen.add(x.id); out.push(x); at[k]!++; more = true; }
    });
  }
  return out;
}

/**
 * The full ranked pool for a question, best first, contradictions with locks
 * removed. Main genres keep their fixed order; sub-genres are those under the
 * chosen main genre(s), or a spread across every main when none is chosen.
 */
export function rankedPool(s: SessionState, category: CategoryId): CatalogueOption[] {
  const rec = s.fields[category].recommendation;
  const recIds = new Set(rec?.value.selections.map((x) => x.optionId) ?? []);
  const conflicts = conflictingIds(s);
  let all: CatalogueOption[] = [...CATALOGUE[category]];
  if (category === "genre") return all; // every main genre, in order
  if (category === "subgenre") {
    const mains = effectiveMains(s);
    const lists = (mains.length ? mains : CATALOGUE.genre.map((g) => g.id)).map((m) => all.filter((o) => o.mains?.includes(m)));
    const picked = interleave(lists);
    if (picked.length >= 12) all = picked;
    else all = [...picked, ...all.filter((o) => !picked.includes(o))]; // never fewer than 12
  }
  const fams = category === "subgenre" ? [] : sessionFamilies(s);
  const ranked = all
    .map((o, i) => ({ o, i, score: (recIds.has(o.id) ? 10 : 0) + familyScore(o, fams) }))
    .sort((a, b) => b.score - a.score || a.i - b.i);
  let pool = ranked.filter((r) => !conflicts.has(r.o.id) || recIds.has(r.o.id));
  if (pool.length < 12) pool = ranked; // never fall below the minimum; QC flags any conflict picked
  return pool.map((r) => r.o);
}

/** How many options one page shows: all main genres; otherwise 12–16, leaving room for a fresh page. */
export function pageSize(category: CategoryId, poolSize: number): number {
  if (category === "genre") return poolSize;
  return Math.min(poolSize, MAX_OPTIONS_SHOWN, Math.max(12, poolSize - 12));
}

function toPage(s: SessionState, category: CategoryId, options: readonly CatalogueOption[]): QuestionOption[] {
  const rec = s.fields[category].recommendation;
  const recIds = new Set(rec?.value.selections.map((x) => x.optionId) ?? []);
  const chosen = options.map((o) => {
    const q = toQuestionOption(o);
    if (recIds.has(o.id)) { q.recommended = true; q.recommendationReason = rec?.reason; }
    return q;
  });
  assertValidOptionSet(chosen);
  return withManualOption(chosen);
}

/**
 * Seed from the curated catalogue, rank for the session, remove contradictions
 * with locks, validate (≥ 12, no near-duplicates), then inject the manual option.
 */
export function generateOptions(s: SessionState, category: CategoryId): QuestionOption[] {
  const pool = rankedPool(s, category);
  return toPage(s, category, pool.slice(0, pageSize(category, pool.length)));
}

export interface RefreshResult {
  options: QuestionOption[];
  /** Option ids shown so far for this question, least recently shown first. */
  shown: string[];
  /** True when every option had been shown, so earlier ones come back. */
  reshuffled: boolean;
}

/**
 * A fresh page for the open question: options not yet shown first (best
 * ranked), then the least recently shown. Never repeats the current set when
 * an alternative exists. Main genres are all on screen, so their order rotates.
 */
export function refreshOptions(s: SessionState, q: Question): RefreshResult {
  const pool = rankedPool(s, q.category);
  const current = q.options.filter((o) => o.kind === "option").map((o) => o.id);
  const history = (q.shown?.length ? q.shown : current).filter((id) => pool.some((o) => o.id === id));
  const byId = new Map(pool.map((o) => [o.id, o]));
  const size = pageSize(q.category, pool.length);
  if (size >= pool.length) {
    // Everything fits on one page: rotate the order so a different part leads.
    const step = Math.max(1, Math.min(6, pool.length - 1));
    const order = current.filter((id) => byId.has(id));
    const rest = pool.filter((o) => !order.includes(o.id)).map((o) => o.id);
    const full = [...order, ...rest];
    const rotated = [...full.slice(step), ...full.slice(0, step)];
    return { options: toPage(s, q.category, rotated.map((id) => byId.get(id)!)), shown: [...rotated], reshuffled: true };
  }
  const seen = new Set(history);
  const unseen = pool.filter((o) => !seen.has(o.id));
  const reshuffled = unseen.length === 0;
  const page: CatalogueOption[] = unseen.slice(0, size);
  const add = (o: CatalogueOption | undefined) => { if (o && page.length < size && !page.includes(o)) page.push(o); };
  for (const id of history) if (!current.includes(id)) add(byId.get(id)); // least recently shown first
  for (const id of [...current].reverse()) add(byId.get(id));
  // Keep the catalogue ranking within the page so the best fits stay first.
  const rank = new Map(pool.map((o, i) => [o.id, i]));
  page.sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  const ids = page.map((o) => o.id);
  const shown = [...history.filter((id) => !ids.includes(id)), ...ids];
  return { options: toPage(s, q.category, page), shown, reshuffled };
}

export function buildQuestion(s: SessionState, category: CategoryId, reason: string, opts: { id: string; refinement?: boolean }): Question {
  const meta = CATEGORIES[category];
  const refLed = s.startingMode === "reference_led" && s.references.length > 0;
  const options = generateOptions(s, category);
  return {
    id: opts.id,
    number: s.questionsAsked + 1,
    category,
    categoryNumber: meta.number,
    categoryTitle: meta.title,
    prompt: refLed ? meta.referenceQuestion : meta.question,
    selection: meta.selection,
    options,
    shown: options.filter((o) => o.kind === "option").map((o) => o.id),
    reason,
    ...(opts.refinement ? { refinement: true } : {}),
  };
}

/** Pairs of option ids in one selection that contradict each other. */
export function conflictsWithin(ids: readonly string[]): [string, string][] {
  const out: [string, string][] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = findCatalogueOption(ids[i]!)?.option, b = findCatalogueOption(ids[j]!)?.option;
    if (a?.conflicts?.includes(ids[j]!) || b?.conflicts?.includes(ids[i]!)) out.push([ids[i]!, ids[j]!]);
  }
  return out;
}
