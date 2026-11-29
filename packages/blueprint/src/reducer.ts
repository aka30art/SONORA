import { CATEGORIES, CATEGORY_IDS, type CategoryId } from "./categories";
import { RuleViolation } from "./errors";
import type { SessionEvent } from "./events";
import { MANUAL_OPTION_ID, type BlueprintField, type FieldValue, type SessionState } from "./types";

export const MAX_QUESTIONS = 15;
export const MIN_MEANINGFUL_OPTIONS = 12;

function emptyField(category: CategoryId): BlueprintField {
  return { category, state: "empty", value: null, provenance: [] };
}

export function emptyFields(): Record<CategoryId, BlueprintField> {
  return Object.fromEntries(CATEGORY_IDS.map((c) => [c, emptyField(c)])) as Record<CategoryId, BlueprintField>;
}

export function initialState(): SessionState {
  return {
    id: "", projectId: "", createdAt: "", updatedAt: "",
    startingMode: "blank_canvas", initialInput: "",
    producerMode: { enabled: false, scope: "session" }, manualMode: false,
    references: [], fields: emptyFields(),
    questionsAsked: 0, questionLog: [], openQuestion: null, pendingMapping: null,
    refinementQueue: [], phase: "questioning", blueprintVersion: 0, eventCount: 0,
  };
}

const clone = <T,>(x: T): T => structuredClone(x);

function assertNotLocked(f: BlueprintField, action: string) {
  if (f.state === "locked") {
    throw new RuleViolation("preserve-locked", `${CATEGORIES[f.category].title} is locked; ${action} requires an explicit unlock first.`);
  }
}

/** Value a field falls back to when its pending value is cleared. */
function restDown(f: BlueprintField): BlueprintField {
  if (f.recommendation) return { ...f, state: "recommended", value: f.recommendation.value, provenance: f.recommendation.provenance };
  return { ...f, state: "empty", value: null, provenance: [] };
}

/**
 * Pure reducer. Every master-prompt state rule that can be checked from the
 * event stream alone is enforced here, so no caller can bypass it.
 */
export function applyEvent(prev: SessionState, e: SessionEvent): SessionState {
  const s = clone(prev);
  s.updatedAt = e.at;
  s.eventCount += 1;
  switch (e.type) {
    case "SessionStarted": {
      const fresh = initialState();
      return { ...fresh, id: e.sessionId, projectId: e.projectId, createdAt: e.at, updatedAt: e.at, startingMode: e.mode, initialInput: e.input, references: e.references, eventCount: 1 };
    }
    case "ReferenceAdded": {
      s.references.push(e.reference);
      s.startingMode = "reference_led";
      return s;
    }
    case "RecommendationProposed": {
      const f = s.fields[e.category];
      assertNotLocked(f, "a new recommendation");
      f.recommendation = { value: e.value, reason: e.reason, provenance: e.provenance };
      if (f.state !== "pending") { f.state = "recommended"; f.value = e.value; f.provenance = e.provenance; }
      return s;
    }
    case "RecommendationRejected": {
      const f = s.fields[e.category];
      assertNotLocked(f, "rejecting a recommendation");
      delete f.recommendation;
      if (f.state === "recommended") s.fields[e.category] = { ...f, state: "empty", value: null, provenance: [] };
      return s;
    }
    case "QuestionAsked": {
      if (s.openQuestion) throw new RuleViolation("one-question-at-a-time", "A question is already open. Answer, confirm or skip it first.");
      if (s.questionsAsked >= MAX_QUESTIONS) throw new RuleViolation("max-15-questions", "Fifteen questions have been asked. Question 16 cannot be created.");
      const q = e.question;
      if (s.fields[q.category].state === "locked") throw new RuleViolation("no-re-ask-locked", `${CATEGORIES[q.category].title} is already locked.`);
      const meaningful = q.options.filter((o) => o.kind === "option");
      if (meaningful.length < MIN_MEANINGFUL_OPTIONS) throw new RuleViolation("min-12-options", `Question has ${meaningful.length} meaningful options; at least ${MIN_MEANINGFUL_OPTIONS} are required.`);
      const last = q.options[q.options.length - 1];
      if (!last || last.id !== MANUAL_OPTION_ID || q.options.filter((o) => o.kind === "manual").length !== 1) {
        throw new RuleViolation("manual-option-last", "“Other — manual input” must be present exactly once, as the last option.");
      }
      s.questionsAsked += 1;
      s.openQuestion = { ...q, number: s.questionsAsked };
      s.questionLog.push({ number: s.questionsAsked, questionId: q.id, category: q.category, askedAt: e.at, outcome: "open", refinement: q.refinement });
      s.refinementQueue = s.refinementQueue.filter((c) => c !== q.category);
      if (s.phase !== "questioning") s.phase = "questioning";
      return s;
    }
    case "OptionsRefreshed": {
      const q = s.openQuestion;
      if (!q || q.id !== e.questionId) throw new RuleViolation("no-open-question", "Refresh does not match the open question.");
      const meaningful = e.options.filter((o) => o.kind === "option");
      if (meaningful.length < MIN_MEANINGFUL_OPTIONS) throw new RuleViolation("min-12-options", `Question has ${meaningful.length} meaningful options; at least ${MIN_MEANINGFUL_OPTIONS} are required.`);
      const last = e.options[e.options.length - 1];
      if (!last || last.id !== MANUAL_OPTION_ID || e.options.filter((o) => o.kind === "manual").length !== 1) {
        throw new RuleViolation("manual-option-last", "“Other — manual input” must be present exactly once, as the last option.");
      }
      s.openQuestion = { ...q, options: e.options, shown: e.shown, refreshes: (q.refreshes ?? 0) + 1, reshuffled: e.reshuffled };
      // Pending catalogue picks that are no longer on screen are dropped; manual text is kept.
      const f = s.fields[q.category];
      if (f.state === "pending" && f.value) {
        const ids = new Set(e.options.map((o) => o.id));
        const kept = f.value.selections.filter((x) => ids.has(x.optionId));
        if (kept.length !== f.value.selections.length) {
          if (!kept.length && !f.value.manual) s.fields[q.category] = restDown(f);
          else {
            f.value = { ...f.value, selections: kept };
            f.provenance = f.provenance.map((p) => (p.kind === "user_option" ? { ...p, optionIds: kept.map((x) => x.optionId) } : p)).filter((p) => p.kind !== "user_option" || p.optionIds.length > 0);
          }
        }
      }
      return s;
    }
    case "OptionSelected": {
      const q = s.openQuestion;
      if (!q || q.id !== e.questionId) throw new RuleViolation("no-open-question", "Selection does not match the open question.");
      const f = s.fields[q.category];
      assertNotLocked(f, "a new selection");
      const ids = [...new Set(e.optionIds)].filter((id) => id !== MANUAL_OPTION_ID);
      const max = q.selection.kind === "single" ? 1 : q.selection.max;
      if (ids.length > max) throw new RuleViolation("selection-limit", `This question allows ${max === 1 ? "one selection" : `up to ${max} selections`}.`);
      const opts = ids.map((id) => {
        const o = q.options.find((x) => x.id === id);
        if (!o) throw new RuleViolation("unknown-option", `Unknown option ${id}.`);
        return { optionId: o.id, label: o.label, clause: o.clause, short: o.short };
      });
      const manual = f.state === "pending" ? f.value?.manual : undefined;
      if (opts.length === 0 && !manual) { s.fields[q.category] = restDown(f); return s; }
      f.state = "pending";
      f.value = { selections: opts, manual };
      f.provenance = [{ kind: "user_option", questionId: q.id, optionIds: ids }, ...(manual ? f.provenance.filter((p) => p.kind === "user_manual") : [])];
      return s;
    }
    case "ManualEntered": {
      const f = s.fields[e.category];
      assertNotLocked(f, "manual input");
      const text = e.manual.text.trim();
      const prevSel = f.state === "pending" ? f.value?.selections ?? [] : [];
      if (!text) {
        if (prevSel.length) { f.value = { selections: prevSel }; f.provenance = f.provenance.filter((p) => p.kind !== "user_manual"); }
        else s.fields[e.category] = restDown(f);
        return s;
      }
      f.state = "pending";
      f.value = { selections: prevSel, manual: { text, mode: e.manual.mode } };
      const prov = e.source === "direct" ? { kind: "user_direct" as const, text } : { kind: "user_manual" as const, questionId: e.questionId, text };
      f.provenance = [...f.provenance.filter((p) => p.kind === "user_option"), prov];
      return s;
    }
    case "DirectMappingProposed": {
      for (const { category, value } of e.values) {
        const f = s.fields[category];
        assertNotLocked(f, "a direct instruction");
        f.state = "pending";
        f.value = value;
        f.provenance = [{ kind: "user_direct", text: e.mapping.text }];
      }
      s.pendingMapping = e.mapping;
      return s;
    }
    case "DirectMappingRejected": {
      for (const c of s.pendingMapping?.categories ?? []) {
        const f = s.fields[c];
        if (f.state === "pending") s.fields[c] = restDown(f);
      }
      s.pendingMapping = null;
      return s;
    }
    case "SelectionCleared": {
      const f = s.fields[e.category];
      assertNotLocked(f, "clearing");
      s.fields[e.category] = restDown(f);
      return s;
    }
    case "DecisionConfirmed": {
      const f = s.fields[e.category];
      if (f.state === "locked") return s; // idempotent
      let value: FieldValue | null = null;
      if (e.source === "pending") {
        if (f.state !== "pending" || !f.value) throw new RuleViolation("lock-requires-confirm", `${CATEGORIES[e.category].title} has no pending selection to confirm.`);
        value = f.value;
        f.lockedFromRecommendation = false;
      } else {
        if (!f.recommendation) throw new RuleViolation("lock-requires-confirm", `${CATEGORIES[e.category].title} has no recommendation to accept.`);
        value = f.recommendation.value;
        f.provenance = f.recommendation.provenance;
        f.lockedFromRecommendation = true;
      }
      f.state = "locked";
      f.value = value;
      f.lockedAt = e.at;
      f.skipped = false;
      s.blueprintVersion += 1;
      if (s.openQuestion?.category === e.category) {
        const entry = s.questionLog.find((l) => l.questionId === s.openQuestion!.id);
        if (entry) entry.outcome = "locked";
        s.openQuestion = null;
      }
      if (s.pendingMapping?.categories.includes(e.category)) {
        const rest = s.pendingMapping.categories.filter((c) => c !== e.category);
        s.pendingMapping = rest.length ? { ...s.pendingMapping, categories: rest } : null;
      }
      return s;
    }
    case "DecisionUnlocked": {
      const f = s.fields[e.category];
      if (f.state !== "locked") return s;
      // Unlocked value becomes a recommendation the user can re-accept.
      f.recommendation = { value: f.value!, reason: `Previously locked — ${e.reason}`, provenance: f.provenance };
      f.state = "recommended";
      delete f.lockedAt;
      f.lockedFromRecommendation = false;
      s.blueprintVersion += 1;
      if (e.requeue && !s.refinementQueue.includes(e.category)) s.refinementQueue.push(e.category);
      return s;
    }
    case "LockedValueRestored": {
      // Used only when promoting a variation the user explicitly chose.
      const f = s.fields[e.category];
      f.state = "locked"; f.value = e.value; f.provenance = e.provenance; f.lockedAt = e.at; f.lockedFromRecommendation = false;
      s.blueprintVersion += 1;
      return s;
    }
    case "QuestionSkipped": {
      const q = s.openQuestion;
      if (!q || q.id !== e.questionId) throw new RuleViolation("no-open-question", "Nothing to skip.");
      const entry = s.questionLog.find((l) => l.questionId === q.id);
      if (entry) entry.outcome = "skipped";
      const f = s.fields[q.category];
      if (f.state === "pending") s.fields[q.category] = restDown(f);
      s.fields[q.category].skipped = true;
      s.openQuestion = null;
      return s;
    }
    case "ModeChanged": {
      if (e.producerMode) s.producerMode = e.producerMode;
      if (e.manualMode !== undefined) s.manualMode = e.manualMode;
      return s;
    }
    case "PhaseChanged": {
      s.phase = e.phase;
      return s;
    }
    case "SessionReset": {
      const fresh = initialState();
      return { ...fresh, id: s.id, projectId: s.projectId, createdAt: s.createdAt, updatedAt: e.at, eventCount: s.eventCount };
    }
  }
}

export function replay(events: readonly SessionEvent[]): SessionState {
  return events.reduce(applyEvent, initialState());
}

export function lockedCategories(s: SessionState): CategoryId[] {
  return CATEGORY_IDS.filter((c) => s.fields[c].state === "locked");
}
