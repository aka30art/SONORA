import { describe, expect, it } from "vitest";
import { MANUAL_OPTION_ID, RuleViolation, applyEvent, diffPrompts, initialState, replay, type Question, type SessionEvent } from "../src";

const q = (id: string, category: Question["category"] = "genre", n = 12): Question => ({
  id, number: 1, category, categoryNumber: "01", categoryTitle: "Genre", prompt: "?", selection: { kind: "multi", max: 2 }, reason: "t",
  options: [
    ...Array.from({ length: n }, (_, i) => ({ id: `o${i}`, kind: "option" as const, label: `Option ${i}`, meaning: "m", clause: `clause ${i}` })),
    { id: MANUAL_OPTION_ID, kind: "manual" as const, label: "Other — manual input", meaning: "m", clause: "" },
  ],
});
const at = "2026-11-29T09:00:00.000Z";

describe("reducer rules", () => {
  it("allows only one open question at a time", () => {
    const s = applyEvent(initialState(), { type: "QuestionAsked", at, question: q("q1") });
    expect(s.openQuestion?.id).toBe("q1");
    expect(() => applyEvent(s, { type: "QuestionAsked", at, question: q("q2", "tempo") })).toThrow(/one-question-at-a-time/);
  });
  it("rejects a question with fewer than 12 meaningful options", () => {
    expect(() => applyEvent(initialState(), { type: "QuestionAsked", at, question: q("q1", "genre", 11) })).toThrow(/min-12-options/);
  });
  it("cannot create question 16", () => {
    const s = { ...initialState(), questionsAsked: 15 };
    expect(() => applyEvent(s, { type: "QuestionAsked", at, question: q("q16") })).toThrow(/max-15-questions/);
  });
  it("never locks on selection — only on DecisionConfirmed", () => {
    let s = applyEvent(initialState(), { type: "QuestionAsked", at, question: q("q1") });
    s = applyEvent(s, { type: "OptionSelected", at, questionId: "q1", optionIds: ["o1"] });
    expect(s.fields.genre.state).toBe("pending");
    expect(s.fields.genre.lockedAt).toBeUndefined();
    s = applyEvent(s, { type: "ManualEntered", at, category: "genre", questionId: "q1", manual: { text: "with jazz chords", mode: "supplement" }, source: "manual" });
    expect(s.fields.genre.state).toBe("pending");
    s = applyEvent(s, { type: "RecommendationProposed", at, category: "tempo", value: { selections: [] }, reason: "r", provenance: [{ kind: "producer", reason: "r" }] });
    expect(s.fields.tempo.state).toBe("recommended");
    s = applyEvent(s, { type: "DecisionConfirmed", at, category: "genre", source: "pending" });
    expect(s.fields.genre.state).toBe("locked");
    expect(s.fields.genre.value?.manual?.text).toBe("with jazz chords");
    expect(s.openQuestion).toBeNull();
  });
  it("refuses to confirm with nothing pending", () => {
    expect(() => applyEvent(initialState(), { type: "DecisionConfirmed", at, category: "drums", source: "pending" })).toThrow(/lock-requires-confirm/);
  });
  it("preserves locked decisions against every overwrite path", () => {
    let s = applyEvent(initialState(), { type: "QuestionAsked", at, question: q("q1") });
    s = applyEvent(s, { type: "OptionSelected", at, questionId: "q1", optionIds: ["o1"] });
    s = applyEvent(s, { type: "DecisionConfirmed", at, category: "genre", source: "pending" });
    const attempts: SessionEvent[] = [
      { type: "RecommendationProposed", at, category: "genre", value: { selections: [] }, reason: "r", provenance: [] },
      { type: "ManualEntered", at, category: "genre", manual: { text: "x", mode: "override" }, source: "manual" },
      { type: "SelectionCleared", at, category: "genre" },
      { type: "DirectMappingProposed", at, mapping: { text: "x", categories: ["genre"], unmapped: [] }, values: [{ category: "genre", value: { selections: [] } }] },
      { type: "QuestionAsked", at, question: q("q2") },
    ];
    for (const e of attempts) expect(() => applyEvent(s, e), e.type).toThrow(RuleViolation);
  });
  it("enforces single/multi selection limits", () => {
    const single = { ...q("q1", "tempo"), selection: { kind: "single" as const } };
    const s = applyEvent(initialState(), { type: "QuestionAsked", at, question: single });
    expect(() => applyEvent(s, { type: "OptionSelected", at, questionId: "q1", optionIds: ["o1", "o2"] })).toThrow(/selection-limit/);
  });
  it("is a projection: replaying events reproduces the state", () => {
    const events: SessionEvent[] = [
      { type: "SessionStarted", at, sessionId: "s1", projectId: "p1", mode: "blank_canvas", input: "", references: [] },
      { type: "QuestionAsked", at, question: q("q1") },
      { type: "OptionSelected", at, questionId: "q1", optionIds: ["o2"] },
      { type: "DecisionConfirmed", at, category: "genre", source: "pending" },
    ];
    const s = events.reduce(applyEvent, initialState());
    expect(replay(events)).toEqual(s);
  });
});

describe("prompt diff", () => {
  it("reports added and removed clauses", () => {
    const d = diffPrompts("A. B. C.", "A. D. C.");
    expect(d.added).toEqual(["D."]);
    expect(d.removed).toEqual(["B."]);
  });
});
