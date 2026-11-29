import {
  CATEGORIES, CATEGORY_IDS, MAX_QUESTIONS, RuleViolation, applyEvent, diffBlueprints, diffPrompts, initialState, isCategoryId, snapshotFields,
  type CategoryId, type FieldValue, type PromptVersion, type SessionEvent, type SessionState,
} from "@sonora/blueprint";
import { CATALOGUE, FAMILY_LABEL, randomiseBlueprint, rerollSeed, tagClashes, type RandomPlan, type RandomiserMode, buildQuestion, conflictingIds, conflictsWithin, familyScore, parseDirectInstruction, planNext, refreshOptions, sessionFamilies, type CatalogueOption } from "@sonora/question-engine";
import { analyseReferences, forbiddenNames } from "@sonora/reference-analysis";
import { blueprintView, buildDelivery, qualityControl, compileSunoPrompt, recommendSettings, type Delivery, type QcReport, type BlueprintSectionView } from "@sonora/prompt-compiler";
import { diagnose } from "./refinement";

export interface Env {
  now(): string;
  id(prefix: string): string;
}

export const defaultEnv: Env = {
  now: () => new Date().toISOString(),
  id: (p) => `${p}_${(globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, "").slice(0, 16)}`,
};

export interface StudioSession {
  state: SessionState;
  events: SessionEvent[];
  meta: {
    pendingRefinement?: { parentVersionId: string; symptoms: string[]; reopened: CategoryId[]; explanation: string; note?: string };
    lastVersionId?: string;
  };
}

export type Command =
  | { type: "NEW_BEAT"; projectId: string; input?: string; mode?: "auto" | "blank_canvas" | "reference_led"; randomiser?: boolean }
  | { type: "PRODUCER_MODE"; enabled: boolean; scope?: "session" | CategoryId[] }
  | { type: "MANUAL_MODE"; enabled: boolean }
  | { type: "REFERENCE_MODE"; input: string }
  | { type: "BEAT_BLUEPRINT" }
  | { type: "SUNO_PROMPT"; versionNumber?: number }
  | { type: "PROMPT_REFINEMENT"; parent: PromptVersion; symptoms: string[]; note?: string }
  | { type: "PROMPT_VARIATIONS"; parent: PromptVersion; categories: CategoryId[]; count: number; startNumber: number }
  | { type: "QUALITY_CONTROL" }
  | { type: "RESET" }
  // Question-flow actions
  | { type: "SELECT"; questionId: string; optionIds: string[] }
  | { type: "MANUAL"; category: CategoryId; text: string; mode?: "override" | "supplement"; questionId?: string }
  | { type: "CONFIRM"; category?: CategoryId }
  | { type: "CHANGE"; category?: CategoryId }
  | { type: "SKIP" }
  | { type: "REFRESH_OPTIONS"; questionId?: string }
  | { type: "DIRECT"; text: string }
  | { type: "CONFIRM_MAPPING" }
  | { type: "REJECT_MAPPING" }
  | { type: "ACCEPT_RECOMMENDATIONS"; categories: CategoryId[] | "all" }
  | { type: "REJECT_RECOMMENDATION"; category: CategoryId }
  | { type: "UNLOCK"; category: CategoryId; reason?: string }
  | { type: "NEXT_QUESTION" }
  | { type: "PROMOTE_VARIATION"; variation: PromptVersion }
  // RANDOMISER: fill and lock every department that is not locked yet, then build the prompt.
  | { type: "RANDOMISE"; mode: RandomiserMode; seed: number; versionNumber?: number };

export const STUDIO_COMMANDS = [
  "NEW BEAT", "PRODUCER MODE", "MANUAL MODE", "REFERENCE MODE", "BEAT BLUEPRINT",
  "SUNO PROMPT", "PROMPT REFINEMENT", "PROMPT VARIATIONS", "QUALITY CONTROL", "RANDOMISER", "RESET",
] as const;

/** QC warnings that make a Perfect roll incoherent (Perfect re-rolls until none remain). */
const PERFECT_REJECTS = new Set(["conflict", "hat-rate", "feel", "harmony-mood", "two-bass-leads", "crowded", "lofi-vs-crisp", "genre-mismatch", "808-ambient", "electronic-in-organic"]);

/** Apply a randomiser plan: recommendation + explicit acceptance per department (the same lock path as “Accept”). */
function applyPlan(session: StudioSession, plan: RandomPlan, at: string): StudioSession {
  const s = session.state;
  const events: SessionEvent[] = [];
  if (s.pendingMapping) events.push({ type: "DirectMappingRejected", at });
  const filled = new Set(plan.picks.map((p) => p.category));
  if (s.openQuestion && !filled.has(s.openQuestion.category)) events.push({ type: "QuestionSkipped", at, questionId: s.openQuestion.id });
  const reason = (u: boolean) => plan.mode === "perfect" ? "Randomiser: in-family pick." : plan.mode === "chaos" ? "Randomiser: random pick." : u ? "Randomiser: deliberate contrast pick." : "Randomiser: in-family pick.";
  for (const p of plan.picks) {
    const opts = p.optionIds.map((id) => CATALOGUE[p.category].find((o) => o.id === id)!);
    events.push({
      type: "RecommendationProposed", at, category: p.category, reason: reason(p.unusual),
      value: { selections: opts.map((o) => ({ optionId: o.id, label: o.label, clause: o.clause, short: o.short })) },
      provenance: [{ kind: "randomiser", mode: plan.mode, seed: plan.seed, ...(p.unusual ? { unusual: true } : {}) }],
    });
    events.push({ type: "DecisionConfirmed", at, category: p.category, source: "recommendation" });
  }
  return emit(session, events);
}

/** Lower is better. Perfect: QC coherence warnings ×10, opposed tags (slow/fast, soft/aggressive, dark/bright…) ×3; both: +1 outside 850–950. */
function trial(session: StudioSession, plan: RandomPlan, at: string, coherence: boolean): number {
  const st = applyPlan(session, plan, at).state;
  const warn = coherence ? qualityControl(st, null).issues.filter((i) => PERFECT_REJECTS.has(i.code)).length * 10 + tagClashes(plan.picks.flatMap((p) => p.optionIds)) * 3 : 0;
  const n = compileSunoPrompt(st).verification.count;
  return warn + (n >= 850 && n <= 950 ? 0 : 1);
}

function randomiserMessage(plan: RandomPlan, total: number): string {
  const fam = plan.families.map((f) => FAMILY_LABEL[f]).join("/") || "no";
  const pl = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const kept = plan.kept.length ? ` ${pl(plan.kept.length, "locked decision")} kept.` : "";
  const open = plan.unfilled.length ? ` No suitable option for: ${plan.unfilled.map((c) => CATEGORIES[c].title).join(", ")}.` : "";
  if (!plan.picks.length) return "Randomiser: every department is already locked, so nothing was rolled. Unlock departments to re-roll them.";
  const odd0 = plan.picks.filter((p) => p.unusual).length === 0;
  if (plan.mode === "perfect" || (plan.mode === "surprise" && odd0)) return `Randomiser · ${plan.mode === "perfect" ? "Perfect" : "Surprise"} (seed ${plan.seed}): ${pl(plan.picks.length, "department")} locked from options that suit the ${fam} family.${kept}${open} Prompt built.`;
  if (plan.mode === "surprise") {
    const odd = plan.picks.filter((p) => p.unusual).map((p) => CATEGORIES[p.category].title);
    return `Randomiser · Surprise (seed ${plan.seed}): ${plan.picks.length - odd.length} of ${plan.picks.length} departments follow the ${fam} family; ${odd.length} deliberately borrow from ${FAMILY_LABEL[plan.contrast!]}: ${odd.join(", ")}.${kept}${open} Prompt built.`;
  }
  return `Randomiser · Chaos (seed ${plan.seed}): ${pl(plan.picks.length, "department")} picked at random, ignoring families and compatibility.${kept} Nothing was corrected; Quality Control lists the clashes. Prompt built.`;
}

export interface CommandResult {
  session: StudioSession;
  delivery?: Delivery;
  versions?: PromptVersion[];
  qc?: QcReport;
  blueprint?: BlueprintSectionView[];
  message?: string;
  diff?: { fields: ReturnType<typeof diffBlueprints>; clauses: ReturnType<typeof diffPrompts> };
}

function emit(session: StudioSession, events: SessionEvent[]): StudioSession {
  let state = session.state;
  for (const e of events) state = applyEvent(state, e); // throws on any rule violation, nothing persisted
  return { ...session, state, events: [...session.events, ...events] };
}

export function namesFor(s: SessionState) {
  return forbiddenNames(s.references);
}

const delegated = (s: SessionState, c: CategoryId) =>
  s.producerMode.enabled && (s.producerMode.scope === "session" || s.producerMode.scope.includes(c));

/** Producer picks for delegated fields: recommendations, never locks. */
function producerProposals(s: SessionState, env: Env): SessionEvent[] {
  if (!s.producerMode.enabled) return [];
  const fams = sessionFamilies(s);
  if (!fams.length && s.fields.genre.state !== "locked") return []; // never assume a starting concept
  const conflicts = conflictingIds(s);
  const out: SessionEvent[] = [];
  for (const c of CATEGORY_IDS) {
    const f = s.fields[c];
    if (!delegated(s, c) || f.state === "locked" || f.state === "pending" || f.recommendation || c === "genre" || c === "subgenre" || c === "finalDirection") continue;
    const meta = CATEGORIES[c];
    const n = meta.selection.kind === "single" ? 1 : Math.min(2, meta.selection.max);
    const ranked = [...CATALOGUE[c]].map((o, i) => ({ o, i, sc: familyScore(o, fams) })).filter((x) => x.sc > 0 && !conflicts.has(x.o.id)).sort((a, b) => b.sc - a.sc || a.i - b.i).slice(0, n).map((x) => x.o);
    if (!ranked.length) continue;
    out.push({
      type: "RecommendationProposed", at: env.now(), category: c,
      value: { selections: ranked.map((o: CatalogueOption) => ({ optionId: o.id, label: o.label, clause: o.clause, short: o.short })) },
      reason: `Producer pick for this direction: ${ranked.map((o) => o.meaning.replace(/\.$/, "")).join("; ")}.`,
      provenance: [{ kind: "producer", reason: "Producer Mode" }],
    });
  }
  return out;
}

/** Ask the next most valuable question, or move to Blueprint review. */
function advance(session: StudioSession, env: Env): StudioSession {
  let s = session;
  const proposals = producerProposals(s.state, env);
  if (proposals.length) s = emit(s, proposals);
  if (s.state.openQuestion || s.state.pendingMapping) return s;
  const plan = planNext(s.state);
  if (plan.category) {
    const q = buildQuestion(s.state, plan.category, plan.reason, { id: env.id("q"), refinement: !!session.meta.pendingRefinement?.reopened.includes(plan.category) });
    return emit(s, [{ type: "QuestionAsked", at: env.now(), question: q }]);
  }
  if (s.state.phase === "questioning") return emit(s, [{ type: "PhaseChanged", at: env.now(), phase: "review" }]);
  return s;
}

function versionFrom(s: SessionState, d: Delivery, env: Env, number: number, kind: PromptVersion["kind"], extra: Partial<PromptVersion> = {}): PromptVersion {
  return {
    id: env.id("pv"), projectId: s.projectId, sessionId: s.id, number, kind, createdAt: env.now(),
    blueprintVersion: s.blueprintVersion, blueprintSnapshot: snapshotFields(s),
    stylePrompt: d.C.text, verifiedCount: d.C.verification.count, withinLimit: d.C.verification.withinLimit,
    inTargetBand: d.C.verification.inTargetBand, countLabel: d.C.countLabel, settings: d.D.settings,
    producerNotes: d.E.notes, copyHistory: [], generationNotes: [], ...extra,
  };
}

export function newSession(): StudioSession {
  return { state: initialState(), events: [], meta: {} };
}

export function dispatch(session: StudioSession, cmd: Command, env: Env = defaultEnv): CommandResult {
  const s = session.state;
  const at = env.now();
  switch (cmd.type) {
    case "NEW_BEAT": {
      const input = (cmd.input ?? "").trim();
      const analysis = cmd.mode === "blank_canvas" || !input ? null : analyseReferences(input, () => env.id("ref"));
      const refLed = cmd.mode === "reference_led" || (!!analysis && analysis.references.length > 0 && cmd.mode !== "blank_canvas");
      const references = refLed && analysis ? analysis.references : [];
      let next = emit(newSession(), [{ type: "SessionStarted", at, sessionId: env.id("ses"), projectId: cmd.projectId, mode: refLed && references.length ? "reference_led" : "blank_canvas", input, references }]);
      if (refLed && analysis) {
        next = emit(next, analysis.direction.map((d) => ({ type: "RecommendationProposed" as const, at, category: d.category, value: d.value, reason: d.reason, provenance: d.provenance })));
      }
      const concept = refLed ? analysis?.concept ?? "" : input;
      if (concept) {
        const p = parseDirectInstruction(concept);
        if (p.values.length) next = emit(next, [{ type: "DirectMappingProposed", at, mapping: { text: concept, categories: p.values.map((v) => v.category), unmapped: p.unmapped }, values: p.values }]);
      }
      // Blank Canvas asks Q1 at once. Reference-Led shows the analysis first; the user keeps traits, then continues.
      // A fresh randomised beat asks nothing: RANDOMISE follows at once.
      if (cmd.randomiser) return { session: next, message: "Randomiser: fresh beat." };
      if (!refLed || !references.length) next = advance(next, env);
      return { session: next, message: refLed && references.length ? "Reference-Led: review the initial direction, keep the traits you want, then continue." : "Blank Canvas: nothing assumed." };
    }
    case "PRODUCER_MODE": {
      let next = emit(session, [{ type: "ModeChanged", at, producerMode: { enabled: cmd.enabled, scope: cmd.scope ?? "session" } }]);
      if (cmd.enabled) next = emit(next, producerProposals(next.state, env));
      return { session: next, message: cmd.enabled ? "Producer Mode: delegated fields are proposed as recommendations. Nothing locks until you accept." : "Producer Mode off." };
    }
    case "MANUAL_MODE":
      return { session: emit(session, [{ type: "ModeChanged", at, manualMode: cmd.enabled }]), message: cmd.enabled ? "Manual Mode: write fields directly, then confirm each one." : "Manual Mode off." };
    case "REFERENCE_MODE": {
      const analysis = analyseReferences(cmd.input, () => env.id("ref"));
      if (!analysis.references.length) throw new RuleViolation("invalid-command", "No artist or song reference recognised. Use “Artist — Song” or an artist name.");
      const events: SessionEvent[] = analysis.references.map((reference) => ({ type: "ReferenceAdded" as const, at, reference }));
      for (const d of analysis.direction) {
        const f = s.fields[d.category];
        if (f.state === "locked" || f.state === "pending") continue; // refine, never overwrite confirmed work
        events.push({ type: "RecommendationProposed", at, category: d.category, value: d.value, reason: d.reason, provenance: d.provenance });
      }
      return { session: emit(session, events), message: "Reference added. Locked decisions are untouched; new traits are recommendations." };
    }
    case "BEAT_BLUEPRINT": {
      const next = s.phase === "questioning" && !s.openQuestion ? emit(session, [{ type: "PhaseChanged", at, phase: "review" }]) : session;
      return { session: next, blueprint: blueprintView(next.state) };
    }
    case "SUNO_PROMPT": {
      // Blocking-field check: genre is the crucial detail; ask one focused question if possible.
      if (s.fields.genre.state !== "locked" && s.questionsAsked < MAX_QUESTIONS && !s.openQuestion && s.fields.genre.state !== "pending") {
        const q = buildQuestion(s, "genre", "Crucial detail missing: the genre identity.", { id: env.id("q") });
        return { session: emit(session, [{ type: "QuestionAsked", at, question: q }]), message: "One focused question first: the genre identity is not locked." };
      }
      const names = namesFor(s);
      const delivery = buildDelivery(s, { names });
      if (!delivery.C.verification.withinLimit) throw new RuleViolation("not-within-limit", delivery.C.countLabel);
      const ref = session.meta.pendingRefinement;
      const version = versionFrom(s, delivery, env, cmd.versionNumber ?? 1, ref ? "refinement" : "main", ref ? { parentVersionId: ref.parentVersionId, refinement: { symptoms: ref.symptoms, reopened: ref.reopened, explanation: ref.explanation, ...(ref.note ? { note: ref.note } : {}) } } : {});
      const next = emit({ ...session, meta: { ...session.meta, pendingRefinement: undefined, lastVersionId: version.id } }, [{ type: "PhaseChanged", at, phase: "delivered" }]);
      return { session: next, delivery, versions: [version] };
    }
    case "PROMPT_REFINEMENT": {
      const d = diagnose(cmd.symptoms);
      if (!d.symptoms.length) throw new RuleViolation("invalid-command", "Choose at least one symptom.");
      const events: SessionEvent[] = [];
      for (const c of d.reopen) {
        if (s.fields[c].state === "locked") events.push({ type: "DecisionUnlocked", at, category: c, reason: `reopened for “${d.symptoms.find((x) => x.affects.includes(c))!.label}”`, requeue: s.questionsAsked < MAX_QUESTIONS });
      }
      let next = emit(session, events);
      for (const sym of d.symptoms) {
        for (const [c, ids] of Object.entries(sym.fixes) as [CategoryId, string[]][]) {
          const opts = ids.map((id) => CATALOGUE[c].find((o) => o.id === id)).filter((o): o is CatalogueOption => !!o);
          if (!opts.length || next.state.fields[c].state === "locked") continue;
          const value: FieldValue = { selections: opts.map((o) => ({ optionId: o.id, label: o.label, clause: o.clause, short: o.short })) };
          next = emit(next, [{ type: "RecommendationProposed", at, category: c, value, reason: `Fix for “${sym.label}”: ${sym.explanation}`, provenance: [{ kind: "refinement", symptom: sym.label }] }]);
        }
      }
      next = { ...next, meta: { ...next.meta, pendingRefinement: { parentVersionId: cmd.parent.id, symptoms: d.symptoms.map((x) => x.label), reopened: d.reopen, explanation: d.explanation, ...(cmd.note ? { note: cmd.note } : {}) } } };
      if (next.state.phase !== "questioning") next = emit(next, [{ type: "PhaseChanged", at, phase: "questioning" }]);
      next = advance(next, env);
      const preserved = CATEGORY_IDS.filter((c) => next.state.fields[c].state === "locked").length;
      return { session: next, message: `${d.explanation} Reopened: ${d.reopen.map((c) => CATEGORIES[c].title).join(", ")}. ${preserved} other locked decisions preserved.` };
    }
    case "PROMPT_VARIATIONS": {
      const count = Math.max(2, Math.min(4, cmd.count));
      const open = cmd.categories.filter(isCategoryId);
      if (!open.length) throw new RuleViolation("invalid-command", "Choose at least one category that may vary.");
      const names = namesFor(s);
      const versions: PromptVersion[] = [];
      const fams = sessionFamilies(s);
      for (let i = 0; i < count; i++) {
        let variant = structuredClone(s);
        const changed: string[] = [];
        for (const c of open) {
          const current = new Set(s.fields[c].value?.selections.map((x) => x.optionId) ?? []);
          const meta = CATEGORIES[c];
          const n = meta.selection.kind === "single" ? 1 : Math.min(2, meta.selection.max);
          const pool = [...CATALOGUE[c]].map((o, idx) => ({ o, idx, sc: familyScore(o, fams) })).filter((x) => !current.has(x.o.id) && x.sc > 0).sort((a, b) => b.sc - a.sc || a.idx - b.idx).map((x) => x.o);
          if (!pool.length) continue;
          const picks = Array.from({ length: n }, (_, k) => pool[(i * n + k) % pool.length]!).filter((o, k, arr) => arr.findIndex((x) => x.id === o.id) === k);
          variant.fields[c] = { category: c, state: "locked", value: { selections: picks.map((o) => ({ optionId: o.id, label: o.label, clause: o.clause, short: o.short })) }, provenance: [{ kind: "variation", parentVersionId: cmd.parent.id }], lockedAt: at };
          changed.push(picks.map((p) => p.label).join(" + "));
        }
        const delivery = buildDelivery(variant, { names });
        versions.push(versionFrom(variant, delivery, env, cmd.startNumber + i, "variation", { parentVersionId: cmd.parent.id, variation: { openCategories: open, title: changed.join(" · ") || `Variation ${i + 1}` } }));
        variant = s;
      }
      return { session, versions, message: `${versions.length} sibling directions. Only ${open.map((c) => CATEGORIES[c].title).join(", ")} varied; everything else stays locked.` };
    }
    case "PROMOTE_VARIATION": {
      const open = cmd.variation.variation?.openCategories ?? [];
      const events: SessionEvent[] = open.map((c) => ({ type: "LockedValueRestored" as const, at, category: c, value: cmd.variation.blueprintSnapshot[c]?.value!, provenance: [{ kind: "variation" as const, parentVersionId: cmd.variation.parentVersionId ?? cmd.variation.id }] })).filter((e) => !!e.value);
      return { session: emit(session, events), message: "Variation promoted: its varied fields are now your locked decisions." };
    }
    case "RANDOMISE": {
      const seed = Math.abs(Math.trunc(cmd.seed)) >>> 0;
      let plan = randomiseBlueprint(s, cmd.mode, seed);
      // Deterministic re-rolls (rerollSeed(seed, 1), (seed, 2), …). Perfect: until QC raises no coherence warning and the
      // prompt sits in the 850–950 band. Surprise: a few tries for the band only (its contrast picks are
      // never swapped for coherent ones). Chaos: never re-rolled.
      if (cmd.mode !== "chaos") {
        const coherence = cmd.mode === "perfect";
        const tries = coherence ? 40 : 8;
        let best = { plan, score: trial(session, plan, at, coherence) };
        for (let k = 1; k < tries && best.score > 0; k++) {
          const p = randomiseBlueprint(s, cmd.mode, rerollSeed(seed, k));
          const sc = trial(session, p, at, coherence);
          if (sc < best.score) best = { plan: { ...p, seed }, score: sc };
        }
        plan = best.plan;
      }
      if (!plan.picks.length) return { session, message: randomiserMessage(plan, CATEGORY_IDS.length) };
      let next = applyPlan({ ...session, meta: { ...session.meta, pendingRefinement: undefined } }, plan, at);
      if (next.state.phase === "questioning" && !next.state.openQuestion) next = emit(next, [{ type: "PhaseChanged", at, phase: "review" }]);
      const built = dispatch(next, { type: "SUNO_PROMPT", versionNumber: cmd.versionNumber ?? 1 }, env);
      return { ...built, message: randomiserMessage(plan, CATEGORY_IDS.length) };
    }
    case "QUALITY_CONTROL": {
      const names = namesFor(s);
      let compiled = null;
      try { compiled = compileSunoPrompt(s, { names }); } catch { compiled = null; }
      return { session, qc: qualityControl(s, compiled, names), message: compiled ? compiled.verification.label : "Prompt could not be compiled." };
    }
    case "RESET":
      return { session: advance({ ...emit(session, [{ type: "SessionReset", at }]), meta: {} }, env), message: "Session reset. Saved prompt versions are kept in the project." };

    case "SELECT": {
      const clash = conflictsWithin(cmd.optionIds)[0];
      if (clash) {
        const [a, b] = clash.map((id) => s.openQuestion?.options.find((o) => o.id === id)?.label ?? id);
        throw new RuleViolation("contradiction", `“${a}” contradicts “${b}”. Pick one.`);
      }
      return { session: emit(session, [{ type: "OptionSelected", at, questionId: cmd.questionId, optionIds: cmd.optionIds }]) };
    }
    case "MANUAL": {
      if (!isCategoryId(cmd.category)) throw new RuleViolation("invalid-command", "Unknown category.");
      return { session: emit(session, [{ type: "ManualEntered", at, category: cmd.category, questionId: cmd.questionId, manual: { text: cmd.text, mode: cmd.mode ?? "supplement" }, source: "manual" }]) };
    }
    case "CONFIRM": {
      const c = cmd.category ?? s.openQuestion?.category;
      if (!c) throw new RuleViolation("no-open-question", "Nothing to confirm.");
      const next = emit(session, [{ type: "DecisionConfirmed", at, category: c, source: "pending" }]);
      return { session: s.manualMode && !s.openQuestion ? next : advance(next, env) };
    }
    case "CHANGE": {
      const c = cmd.category ?? s.openQuestion?.category;
      if (!c) throw new RuleViolation("no-open-question", "Nothing to change.");
      return { session: emit(session, [{ type: "SelectionCleared", at, category: c }]) };
    }
    case "REFRESH_OPTIONS": {
      const q = s.openQuestion;
      if (!q || (cmd.questionId && cmd.questionId !== q.id)) throw new RuleViolation("invalid-command", "Refresh does not match the open question.");
      const r = refreshOptions(s, q);
      const next = emit(session, [{ type: "OptionsRefreshed", at, questionId: q.id, options: r.options, shown: r.shown, reshuffled: r.reshuffled }]);
      return {
        session: next,
        message: !r.reshuffled ? "Fresh options for this question." : q.category === "genre" ? "Every main genre is already listed; the order has been shuffled." : "You have seen every option for this question; showing earlier ones again.",
      };
    }
    case "SKIP": {
      if (!s.openQuestion) throw new RuleViolation("no-open-question", "Nothing to skip.");
      return { session: advance(emit(session, [{ type: "QuestionSkipped", at, questionId: s.openQuestion.id }]), env) };
    }
    case "DIRECT": {
      const p = parseDirectInstruction(cmd.text, s.openQuestion?.category);
      const lockedHits = p.values.filter((v) => s.fields[v.category].state === "locked");
      const values = p.values.filter((v) => s.fields[v.category].state !== "locked");
      const unmapped = [...p.unmapped, ...lockedHits.map((v) => `${CATEGORIES[v.category].title} is locked — unlock it to change`)];
      if (!values.length) return { session, message: unmapped.length ? `Not mapped: ${unmapped.join("; ")}.` : "Nothing to map." };
      return { session: emit(session, [{ type: "DirectMappingProposed", at, mapping: { text: cmd.text, categories: values.map((v) => v.category), unmapped }, values }]), message: "Check the mapping, then confirm it." };
    }
    case "CONFIRM_MAPPING": {
      const cats = s.pendingMapping?.categories ?? [];
      if (!cats.length) throw new RuleViolation("lock-requires-confirm", "No mapping to confirm.");
      const next = emit(session, cats.map((category) => ({ type: "DecisionConfirmed" as const, at, category, source: "pending" as const })));
      return { session: advance(next, env) };
    }
    case "REJECT_MAPPING":
      return { session: advance(emit(session, [{ type: "DirectMappingRejected", at }]), env) };
    case "ACCEPT_RECOMMENDATIONS": {
      const cats = (cmd.categories === "all" ? CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended") : cmd.categories).filter((c) => s.fields[c].recommendation && s.fields[c].state !== "locked");
      const next = emit(session, cats.map((category) => ({ type: "DecisionConfirmed" as const, at, category, source: "recommendation" as const })));
      return { session: next.state.phase === "questioning" ? advance(next, env) : next };
    }
    case "REJECT_RECOMMENDATION":
      return { session: emit(session, [{ type: "RecommendationRejected", at, category: cmd.category }]) };
    case "UNLOCK": {
      const next = emit(session, [{ type: "DecisionUnlocked", at, category: cmd.category, reason: cmd.reason ?? "unlocked in Blueprint review", requeue: s.questionsAsked < MAX_QUESTIONS }]);
      return { session: next, message: s.questionsAsked < MAX_QUESTIONS ? "Unlocked. Continue to reopen its question." : "Unlocked. The 20-question cap is reached, so accept the recommendation or edit it manually." };
    }
    case "NEXT_QUESTION": {
      let next = session;
      if (next.state.phase !== "questioning") next = emit(next, [{ type: "PhaseChanged", at, phase: "questioning" }]);
      return { session: advance(next, env) };
    }
  }
}

export { recommendSettings };
