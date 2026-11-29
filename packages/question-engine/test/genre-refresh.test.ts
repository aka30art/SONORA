import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, MANUAL_OPTION_ID, applyEvent, initialState, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, MAIN_GENRE_IDS, buildQuestion, parseDirectInstruction, planNext, refreshOptions, toQuestionOption, validateOptionSet } from "../src";

function lockGenre(s: SessionState, ids: string[]): SessionState {
  s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "genre", "t", { id: "q1" }) });
  s = applyEvent(s, { type: "OptionSelected", at: "t", questionId: "q1", optionIds: ids });
  return applyEvent(s, { type: "DecisionConfirmed", at: "t", category: "genre", source: "pending" });
}
const meaningful = (q: { options: { kind: string; id: string }[] }) => q.options.filter((o) => o.kind === "option").map((o) => o.id);

describe("main genre and sub-genre", () => {
  it("lists every main genre on Q1, in order, with Other last", () => {
    const q = buildQuestion(initialState(), "genre", "t", { id: "q1" });
    expect(meaningful(q)).toEqual([...MAIN_GENRE_IDS]);
    expect(MAIN_GENRE_IDS.length).toBeGreaterThanOrEqual(30);
    expect(q.options[q.options.length - 1]!.id).toBe(MANUAL_OPTION_ID);
    expect(q.selection).toEqual({ kind: "multi", max: 2 });
  });
  it("has at least 12 real sub-genres under every main genre", () => {
    for (const m of MAIN_GENRE_IDS) expect(CATALOGUE.subgenre.filter((o) => o.mains?.includes(m)).length, m).toBeGreaterThanOrEqual(12);
    for (const o of CATALOGUE.subgenre) for (const m of o.mains ?? []) expect(MAIN_GENRE_IDS, o.id).toContain(m);
  });
  it("keeps the original sixteen sub-genre ids", () => {
    for (const id of ["g-dark-trap", "g-rage-trap", "g-uk-drill", "g-boombap", "g-lofi", "g-alt-rnb", "g-pop-rap", "g-afro-fusion", "g-amapiano", "g-deep-house", "g-dnb", "g-synthwave", "g-cinematic", "g-ambient", "g-organic-melodic", "g-experimental"]) {
      expect(CATALOGUE.subgenre.some((o) => o.id === id), id).toBe(true);
    }
  });
  it("expands every other category to a broad pool", () => {
    for (const c of CATEGORY_IDS.filter((c) => c !== "genre" && c !== "subgenre")) {
      expect(CATALOGUE[c].length, c).toBeGreaterThanOrEqual(28);
      expect(CATALOGUE[c].length, c).toBeLessThanOrEqual(36);
    }
  });
  it("Blank Canvas asks main genre first, then the sub-genre for that main", () => {
    let s = initialState();
    expect(planNext(s).category).toBe("genre");
    s = lockGenre(s, ["mg-trap"]);
    expect(planNext(s).category).toBe("subgenre");
    const q2 = buildQuestion(s, "subgenre", "t", { id: "q2" });
    const ids = meaningful(q2);
    expect(ids.length).toBeGreaterThanOrEqual(12);
    expect(ids.length).toBeLessThanOrEqual(16);
    for (const id of ids) expect(CATALOGUE.subgenre.find((o) => o.id === id)!.mains, id).toContain("mg-trap");
  });
  it("asks the sub-genre with a broad spread when the main genre was skipped", () => {
    let s = initialState();
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "genre", "t", { id: "q1" }) });
    s = applyEvent(s, { type: "QuestionSkipped", at: "t", questionId: "q1" });
    expect(planNext(s).category).toBe("subgenre");
    const q = buildQuestion(s, "subgenre", "t", { id: "q2" });
    const ids = meaningful(q);
    expect(ids.length).toBeGreaterThanOrEqual(12);
    const mains = new Set(ids.flatMap((id) => CATALOGUE.subgenre.find((o) => o.id === id)!.mains!));
    expect(mains.size).toBeGreaterThanOrEqual(12);
  });
  it("maps a sub-genre word to both the sub-genre and its main genre", () => {
    const p = parseDirectInstruction("trap soul, 70 bpm");
    expect(p.values.find((v) => v.category === "subgenre")!.value.selections[0]!.optionId).toBe("sg-trapsoul");
    expect(p.values.find((v) => v.category === "genre")!.value.selections[0]!.optionId).toBe("mg-trap");
  });
});

describe("refresh options", () => {
  it("returns a different set of at least 12, keeps Other last and the same question", () => {
    let s = lockGenre(initialState(), ["mg-trap"]);
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "atmosphere", "t", { id: "q2" }) });
    const before = s.questionsAsked;
    const q = s.openQuestion!;
    const r = refreshOptions(s, q);
    const a = meaningful(q), b = meaningful({ options: r.options });
    expect(b.length).toBeGreaterThanOrEqual(12);
    expect(b).not.toEqual(a);
    expect(b.filter((id) => !a.includes(id)).length).toBeGreaterThanOrEqual(12);
    expect(r.options[r.options.length - 1]!.id).toBe(MANUAL_OPTION_ID);
    s = applyEvent(s, { type: "OptionsRefreshed", at: "t", questionId: q.id, options: r.options, shown: r.shown, reshuffled: r.reshuffled });
    expect(s.openQuestion!.id).toBe(q.id);
    expect(s.openQuestion!.number).toBe(q.number);
    expect(s.questionsAsked).toBe(before);
    expect(validateOptionSet(r.options.filter((o) => o.kind === "option")).valid).toBe(true);
  });
  it("cycles through the whole pool, then reshuffles honestly", () => {
    let s = lockGenre(initialState(), ["mg-house"]);
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "drums", "t", { id: "q2" }) });
    const seen = new Set(meaningful(s.openQuestion!));
    let reshuffled = false;
    for (let i = 0; i < 6 && !reshuffled; i++) {
      const prev = meaningful(s.openQuestion!);
      const r = refreshOptions(s, s.openQuestion!);
      expect(meaningful({ options: r.options })).not.toEqual(prev);
      meaningful({ options: r.options }).forEach((id) => seen.add(id));
      reshuffled = r.reshuffled;
      s = applyEvent(s, { type: "OptionsRefreshed", at: "t", questionId: "q2", options: r.options, shown: r.shown, reshuffled: r.reshuffled });
    }
    expect(reshuffled).toBe(true);
    expect(seen.size).toBe(CATALOGUE.drums.length);
  });
  it("keeps manual text and drops pending picks that are no longer shown", () => {
    let s = lockGenre(initialState(), ["mg-trap"]);
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "tempo", "t", { id: "q2" }) });
    const first = meaningful(s.openQuestion!)[0]!;
    s = applyEvent(s, { type: "OptionSelected", at: "t", questionId: "q2", optionIds: [first] });
    s = applyEvent(s, { type: "ManualEntered", at: "t", category: "tempo", questionId: "q2", manual: { text: "a touch faster", mode: "supplement" }, source: "manual" });
    const r = refreshOptions(s, s.openQuestion!);
    s = applyEvent(s, { type: "OptionsRefreshed", at: "t", questionId: "q2", options: r.options, shown: r.shown, reshuffled: r.reshuffled });
    const v = s.fields.tempo.value;
    expect(v?.manual?.text).toBe("a touch faster");
    expect(v?.selections.some((x) => x.optionId === first)).toBe(meaningful(s.openQuestion!).includes(first));
  });
  it("rotates the main-genre list, since every main genre is already shown", () => {
    let s = initialState();
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "genre", "t", { id: "q1" }) });
    const r = refreshOptions(s, s.openQuestion!);
    const ids = meaningful({ options: r.options });
    expect(r.reshuffled).toBe(true);
    expect([...ids].sort()).toEqual([...MAIN_GENRE_IDS].sort());
    expect(ids).not.toEqual([...MAIN_GENRE_IDS]);
  });
  it("never shows a near-duplicate pair in any category pool", () => {
    for (const c of CATEGORY_IDS) expect(validateOptionSet(CATALOGUE[c].map(toQuestionOption)).duplicates, c).toEqual([]);
  });
});
