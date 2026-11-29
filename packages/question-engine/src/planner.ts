import { CATEGORY_IDS, MAX_QUESTIONS, type CategoryId, type SessionState } from "@sonora/blueprint";
import type { Family } from "./catalogue-types";
import { sessionFamilies } from "./context";

/** Expected impact of each category on the compiled prompt (priority order). */
export const BASE_IMPACT: Readonly<Record<CategoryId, number>> = {
  genre: 1, subgenre: 0.98, tempo: 0.95, instrumentation: 0.9, drums: 0.85, bass: 0.8, melodicIdentity: 0.82,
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
export const CRUCIAL: readonly CategoryId[] = ["genre", "subgenre", "tempo", "instrumentation"];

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
  if (s.questionsAsked >= MAX_QUESTIONS) return { category: null, reason: "Twenty questions asked — the hard cap.", stop: "cap", scores };

  // Refinement re-asks reopened fields first.
  for (const c of s.refinementQueue) {
    if (s.fields[c].state !== "locked") return { category: c, reason: "Reopened by Prompt Refinement.", scores };
  }

  const fams = sessionFamilies(s);
  const refLed = s.startingMode === "reference_led" && s.references.length > 0;
  const genreKnown = s.fields.genre.state !== "empty";
  const settled = (c: CategoryId) => {
    const f = s.fields[c];
    return f.state === "locked" || f.state === "pending" || !!f.skipped || s.questionLog.some((l) => l.category === c && l.outcome !== "open");
  };
  // Main genre first, then its sub-genre (Reference-Led: once the analysis is reviewed).
  const genreOpen = !settled("genre");
  const subOpen = !settled("subgenre");

  for (const c of CATEGORY_IDS) {
    const f = s.fields[c];
    let skip: string | undefined;
    if (f.state === "locked") skip = "locked";
    else if (f.state === "pending") skip = "pending confirmation";
    else if (f.skipped) skip = "skipped by user";
    else if (s.questionLog.some((l) => l.category === c && l.outcome !== "open")) skip = "already asked";
    else if (s.manualMode && !CRUCIAL.includes(c)) skip = "Manual Mode: gap questions only";
    else if (delegated(s, c) && !(c === "genre" && !genreKnown) && !(c === "subgenre" && s.fields.subgenre.state === "empty")) skip = "delegated to Producer Mode";
    let score = BASE_IMPACT[c];
    for (const fam of fams) score *= FAMILY_MULTIPLIER[fam]?.[c] ?? 1;
    if (!skip && score < MATERIAL_THRESHOLD) skip = "would not materially improve this prompt";
    // Blank Canvas: the broad direction question comes first; nothing is assumed.
    if (!refLed && !genreKnown && c !== "genre" && !skip) score *= 0.1;
    // Reference-Led: the analysis is shown first; recommended traits rank a little lower.
    if (refLed && f.state === "recommended" && c !== "genre" && c !== "subgenre") score *= 0.85;
    // Identity order: main genre, then sub-genre, before anything else.
    if (!skip && c === "genre" && genreOpen) score = 3;
    if (!skip && c === "subgenre" && subOpen && !genreOpen) score = 2;
    if (!skip && c === "subgenre" && genreOpen) score = Math.min(score, 0.5);
    if (c === "finalDirection") score = Math.min(score, 0.36); // always last
    // ...but never squeezed out by the cap: the last question slot belongs to Final Direction.
    if (c === "finalDirection" && !skip && s.questionsAsked >= MAX_QUESTIONS - 1) score = 4;
    scores.push({ category: c, score: Number(score.toFixed(3)), ...(skip ? { skippedBecause: skip } : {}) });
  }
  const open = scores.filter((x) => !x.skippedBecause).sort((a, b) => b.score - a.score);
  // Final Direction is always the last question: asked once nothing else is left (or on the last slot).
  const fd = open.findIndex((x) => x.category === "finalDirection");
  if (fd >= 0 && open.length > 1 && s.questionsAsked < MAX_QUESTIONS - 1) open.push(...open.splice(fd, 1));
  const top = open[0];
  if (!top) return { category: null, reason: "Nothing left that would materially improve the prompt.", stop: "no-material-gain", scores };
  const reason = !refLed && !genreKnown && top.category === "genre"
    ? "Blank Canvas: establish the broad musical direction first."
    : top.category === "genre"
      ? "Main genre first: it shapes every other question."
    : top.category === "subgenre" && subOpen
      ? "Narrow the main genre to a sub-genre before the details."
    : refLed && s.fields[top.category].state === "recommended"
      ? "Refines a trait proposed by the reference analysis."
      : "Highest expected impact on the compiled prompt for this direction.";
  return { category: top.category, reason, scores };
}
