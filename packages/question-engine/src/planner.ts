import { CATEGORY_IDS, MAX_QUESTIONS, type CategoryId, type SessionState } from "@sonora/blueprint";
import type { Family } from "./catalogue-types";
import { sessionFamilies } from "./context";

/** Expected impact of each category on the compiled prompt (priority order). */
export const BASE_IMPACT: Readonly<Record<CategoryId, number>> = {
  genre: 1, tempo: 0.95, instrumentation: 0.9, drums: 0.85, bass: 0.8, melodicIdentity: 0.82,
  harmony: 0.7, atmosphere: 0.75, soundDesign: 0.6, arrangement: 0.62, productionAesthetic: 0.56,
  melodicArrangement: 0.5, energy: 0.46, mixing: 0.48, finalDirection: 0.4,
};

/** Family-specific multipliers: why a category may not improve this prompt. */
const FAMILY_MULTIPLIER: Partial<Record<Family, Partial<Record<CategoryId, number>>>> = {
  ambient: { drums: 0.6, bass: 0.4, mixing: 0.7, melodicArrangement: 0.7 },
  cinematic: { bass: 0.7, mixing: 0.8 },
  lofi: { energy: 0.6, mixing: 0.7, melodicArrangement: 0.8 },
  boombap: { energy: 0.6 },
  house: { melodicArrangement: 0.7, harmony: 0.9 },
  afro: { melodicArrangement: 0.8 },
  experimental: { harmony: 0.8 },
};

export const MATERIAL_THRESHOLD = 0.35;
export const CRUCIAL: readonly CategoryId[] = ["genre", "tempo", "instrumentation"];

export interface PlanResult {
  category: CategoryId | null;
  reason: string;
  stop?: "cap" | "no-material-gain" | "question-open";
  scores: { category: CategoryId; score: number; skippedBecause?: string }[];
}

function delegated(s: SessionState, c: CategoryId): boolean {
  if (!s.producerMode.enabled) return false;
  return s.producerMode.scope === "session" ? true : s.producerMode.scope.includes(c);
}

/**
 * The questionnaire is a pool, not a checklist. Returns the single most
 * valuable next category, or null with the reason to stop.
 */
export function planNext(s: SessionState): PlanResult {
  const scores: PlanResult["scores"] = [];
  if (s.openQuestion) return { category: null, reason: "One question at a time: a question is already open.", stop: "question-open", scores };
  if (s.questionsAsked >= MAX_QUESTIONS) return { category: null, reason: "Fifteen questions asked — the hard cap.", stop: "cap", scores };

  // Refinement re-asks reopened fields first.
  for (const c of s.refinementQueue) {
    if (s.fields[c].state !== "locked") return { category: c, reason: "Reopened by Prompt Refinement.", scores };
  }

  const fams = sessionFamilies(s);
  const refLed = s.startingMode === "reference_led" && s.references.length > 0;
  const genreKnown = s.fields.genre.state !== "empty";

  for (const c of CATEGORY_IDS) {
    const f = s.fields[c];
    let skip: string | undefined;
    if (f.state === "locked") skip = "locked";
    else if (f.state === "pending") skip = "pending confirmation";
    else if (f.skipped) skip = "skipped by user";
    else if (s.questionLog.some((l) => l.category === c && l.outcome !== "open")) skip = "already asked";
    else if (s.manualMode && !CRUCIAL.includes(c)) skip = "Manual Mode: gap questions only";
    else if (delegated(s, c) && !(c === "genre" && !genreKnown)) skip = "delegated to Producer Mode";
    let score = BASE_IMPACT[c];
    for (const fam of fams) score *= FAMILY_MULTIPLIER[fam]?.[c] ?? 1;
    if (!skip && score < MATERIAL_THRESHOLD) skip = "would not materially improve this prompt";
    // Blank Canvas: the broad direction question comes first; nothing is assumed.
    if (!refLed && !genreKnown && c !== "genre" && !skip) score *= 0.1;
    // Reference-Led: never open by asking for a genre; refine the gaps first.
    if (refLed) {
      if (c === "genre") score *= 0.3;
      if (f.state === "recommended") score *= 0.85; // reference already proposes something
    }
    if (c === "finalDirection") score = Math.min(score, 0.36); // always last
    scores.push({ category: c, score: Number(score.toFixed(3)), ...(skip ? { skippedBecause: skip } : {}) });
  }
  const open = scores.filter((x) => !x.skippedBecause).sort((a, b) => b.score - a.score);
  const top = open[0];
  if (!top) return { category: null, reason: "Nothing left that would materially improve the prompt.", stop: "no-material-gain", scores };
  const reason = !refLed && !genreKnown && top.category === "genre"
    ? "Blank Canvas: establish the broad musical direction first."
    : refLed && s.fields[top.category].state === "recommended"
      ? "Refines a trait proposed by the reference analysis."
      : "Highest expected impact on the compiled prompt for this direction.";
  return { category: top.category, reason, scores };
}
