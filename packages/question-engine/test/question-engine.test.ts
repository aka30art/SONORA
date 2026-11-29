import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, MANUAL_OPTION_ID, MANUAL_OPTION_LABEL, RuleViolation, applyEvent, initialState, type QuestionOption } from "@sonora/blueprint";
import {
  CATALOGUE, MATERIAL_THRESHOLD, areNearDuplicates, assertValidOptionSet, buildQuestion, findCatalogueOption, generateOptions,
  parseDirectInstruction, planNext, toQuestionOption, validateOptionSet, withManualOption,
} from "../src";

const opt = (id: string, label: string): QuestionOption => ({ id, kind: "option", label, meaning: `${label} meaning`, clause: label.toLowerCase() });
const twelve = () => Array.from({ length: 12 }, (_, i) => opt(`o${i}`, ["Felt piano", "Analogue pads", "Nylon guitar", "Strings", "Rhodes", "Supersaws", "Brass", "Organ", "FM bells", "Choir", "Harp", "Kalimba"][i]!));

describe("catalogue", () => {
  it("has at least 12 meaningful, distinct options in every one of the 16 categories", () => {
    expect(Object.keys(CATALOGUE).sort()).toEqual([...CATEGORY_IDS].sort());
    for (const c of CATEGORY_IDS) {
      const r = validateOptionSet(CATALOGUE[c].map(toQuestionOption));
      expect(r.errors, c).toEqual([]);
      expect(r.meaningfulCount, c).toBeGreaterThanOrEqual(12);
    }
  });
  it("only references real option ids in conflicts", () => {
    for (const c of CATEGORY_IDS) for (const o of CATALOGUE[c]) for (const x of o.conflicts ?? []) expect(findCatalogueOption(x), `${o.id} → ${x}`).toBeTruthy();
  });
  it("never puts an artist or song name in a compiled clause (examples stay on the card)", () => {
    for (const c of CATEGORY_IDS) for (const o of CATALOGUE[c]) if (o.example) expect(o.clause.toLowerCase()).not.toContain(o.example.track.split(" — ")[0]!.toLowerCase());
  });
});

describe("validator", () => {
  it("rejects sets with fewer than 12 meaningful options", () => {
    const eleven = twelve().slice(0, 11);
    expect(validateOptionSet(eleven).valid).toBe(false);
    expect(() => assertValidOptionSet(eleven)).toThrow(RuleViolation);
    // The manual option does not count towards the 12.
    expect(validateOptionSet(withManualOption(eleven)).valid).toBe(false);
    expect(validateOptionSet(twelve()).valid).toBe(true);
  });
  it("rejects near-duplicates", () => {
    expect(areNearDuplicates(opt("a", "Felt Piano"), opt("b", "felt pianos"))).toBe(true);
    expect(areNearDuplicates(opt("a", "Dark melodic trap"), opt("b", "Melodic dark trap"))).toBe(true);
    expect(areNearDuplicates(opt("a", "140 BPM half-time"), opt("b", "142 BPM half-time"))).toBe(false);
    const set = [...twelve(), opt("dup", "Felt Piano")];
    const r = validateOptionSet(set);
    expect(r.valid).toBe(false);
    expect(r.duplicates.length).toBe(1);
  });
  it("rejects options that imitate the manual option", () => {
    expect(validateOptionSet([...twelve(), opt("x", "Other — type it")]).valid).toBe(false);
  });
});

describe("manual option injection", () => {
  it("always appends “Other — manual input” last, exactly once, and strips impostors", () => {
    const fake: QuestionOption = { id: MANUAL_OPTION_ID, kind: "manual", label: "Other", meaning: "x", clause: "" };
    const out = withManualOption([fake, ...twelve(), opt("y", "Other — something")]);
    expect(out[out.length - 1]!.id).toBe(MANUAL_OPTION_ID);
    expect(out[out.length - 1]!.label).toBe(MANUAL_OPTION_LABEL);
    expect(out.filter((o) => o.kind === "manual").length).toBe(1);
    expect(out.length).toBe(13);
  });
  it("is present on every generated question in every category", () => {
    const s = initialState();
    for (const c of CATEGORY_IDS) {
      const options = generateOptions(s, c);
      expect(options[options.length - 1]!.label).toBe(MANUAL_OPTION_LABEL);
      expect(options.filter((o) => o.kind === "option").length).toBeGreaterThanOrEqual(12);
    }
  });
  it("cannot be removed: the reducer rejects a question without it", () => {
    const s = initialState();
    const q = buildQuestion(s, "genre", "t", { id: "q1" });
    const stripped = { ...q, options: q.options.slice(0, -1) };
    expect(() => applyEvent(s, { type: "QuestionAsked", at: "t", question: stripped })).toThrow(/manual-option-last/);
    const moved = { ...q, options: [q.options[q.options.length - 1]!, ...q.options.slice(0, -1)] };
    expect(() => applyEvent(s, { type: "QuestionAsked", at: "t", question: moved })).toThrow(/manual-option-last/);
  });
});

describe("planner", () => {
  it("Blank Canvas opens with the broad genre question and assumes nothing", () => {
    const s = initialState();
    expect(planNext(s).category).toBe("genre");
    expect(CATEGORY_IDS.every((c) => s.fields[c].state === "empty")).toBe(true);
  });
  it("never plans a second question while one is open", () => {
    let s = initialState();
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "genre", "t", { id: "q1" }) });
    expect(planNext(s).category).toBeNull();
    expect(planNext(s).stop).toBe("question-open");
  });
  it("skips locked and supplied fields and categories below the material threshold", () => {
    let s = initialState();
    s = applyEvent(s, { type: "QuestionAsked", at: "t", question: buildQuestion(s, "genre", "t", { id: "q1" }) });
    s = applyEvent(s, { type: "OptionSelected", at: "t", questionId: "q1", optionIds: ["mg-ambient"] });
    s = applyEvent(s, { type: "DecisionConfirmed", at: "t", category: "genre", source: "pending" });
    const plan = planNext(s);
    expect(plan.category).not.toBe("genre");
    expect(plan.scores.find((x) => x.category === "genre")?.skippedBecause).toBe("locked");
    const bass = plan.scores.find((x) => x.category === "bass")!;
    expect(bass.score).toBeLessThan(MATERIAL_THRESHOLD);
    expect(bass.skippedBecause).toMatch(/materially/);
  });
  it("stops at the cap", () => {
    const s = { ...initialState(), questionsAsked: 20 };
    expect(planNext(s)).toMatchObject({ category: null, stop: "cap" });
  });
});

describe("direct instructions", () => {
  it("maps a clear instruction to fields as a proposal", () => {
    const p = parseDirectInstruction("UK drill, 144 bpm, sliding 808, dark piano melody, no vocals");
    const cats = p.values.map((v) => v.category);
    expect(cats).toEqual(expect.arrayContaining(["genre", "tempo", "bass", "finalDirection"]));
    expect(p.values.find((v) => v.category === "subgenre")!.value.selections[0]!.optionId).toBe("g-uk-drill");
    expect(p.values.find((v) => v.category === "genre")!.value.selections[0]!.optionId).toBe("mg-drill");
    expect(p.values.find((v) => v.category === "finalDirection")!.value.selections[0]!.optionId).toBe("f-instrumental-only");
  });
});
