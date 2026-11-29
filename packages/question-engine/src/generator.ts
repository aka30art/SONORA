import { CATEGORIES, type CategoryId, type Question, type QuestionOption, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "./catalogue";
import type { CatalogueOption } from "./catalogue-types";
import { familyScore, selectedOptionIds, sessionFamilies } from "./context";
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

/**
 * Seed from the curated catalogue, rank for the session, remove contradictions
 * with locks, validate (≥ 12, no near-duplicates), then inject the manual option.
 */
export function generateOptions(s: SessionState, category: CategoryId): QuestionOption[] {
  const fams = sessionFamilies(s);
  const rec = s.fields[category].recommendation;
  const recIds = new Set(rec?.value.selections.map((x) => x.optionId) ?? []);
  const conflicts = conflictingIds(s);
  const all = CATALOGUE[category];
  const ranked = all
    .map((o, i) => ({ o, i, score: (recIds.has(o.id) ? 10 : 0) + familyScore(o, fams) }))
    .sort((a, b) => b.score - a.score || a.i - b.i);
  let pool = ranked.filter((r) => !conflicts.has(r.o.id) || recIds.has(r.o.id));
  if (pool.length < 12) pool = ranked; // never fall below the minimum; QC flags any conflict picked
  const chosen = pool.slice(0, MAX_OPTIONS_SHOWN).map(({ o }) => {
    const q = toQuestionOption(o);
    if (recIds.has(o.id)) { q.recommended = true; q.recommendationReason = rec?.reason; }
    return q;
  });
  assertValidOptionSet(chosen);
  return withManualOption(chosen);
}

export function buildQuestion(s: SessionState, category: CategoryId, reason: string, opts: { id: string; refinement?: boolean }): Question {
  const meta = CATEGORIES[category];
  const refLed = s.startingMode === "reference_led" && s.references.length > 0;
  return {
    id: opts.id,
    number: s.questionsAsked + 1,
    category,
    categoryNumber: meta.number,
    categoryTitle: meta.title,
    prompt: refLed ? meta.referenceQuestion : meta.question,
    selection: meta.selection,
    options: generateOptions(s, category),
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
