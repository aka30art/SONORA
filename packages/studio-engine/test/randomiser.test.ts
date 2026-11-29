import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, type CategoryId, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption, randomiseBlueprint, tagClashes, type Family } from "@sonora/question-engine";
import { compileSunoPrompt, qualityControl } from "@sonora/prompt-compiler";
import { analyseReferences, forbiddenNames } from "@sonora/reference-analysis";
import { dispatch, newSession, type StudioSession } from "../src";
import { answer, start, testEnv } from "./helpers";

const fresh = (env = testEnv()) => dispatch(newSession(), { type: "NEW_BEAT", projectId: "prj_r", input: "", mode: "blank_canvas", randomiser: true }, env).session;
const roll = (mode: "perfect" | "surprise" | "chaos", seed: number, s?: StudioSession) => {
  const env = testEnv();
  return dispatch(s ?? fresh(env), { type: "RANDOMISE", mode, seed }, env);
};
const ids = (st: SessionState, c: CategoryId) => st.fields[c].value?.selections.map((x) => x.optionId) ?? [];
const seedFamilies = (st: SessionState): Family[] => [...new Set(["genre", "subgenre"].flatMap((c) => ids(st, c as CategoryId).flatMap((id) => findCatalogueOption(id)?.option.defines ?? [])))];
const fams = (id: string) => findCatalogueOption(id)?.option.families ?? [];
const SEEDS = Array.from({ length: 25 }, (_, i) => 1000 + i * 7919);

describe("RANDOMISER", () => {
  it("“future house” keeps its genre word: Future is not filtered from prompts unless it is a reference", () => {
    const r = roll("surprise", 5);
    expect(ids(r.session.state, "subgenre")).toEqual(["sg-future-house"]);
    expect(r.delivery!.C.text.startsWith("Future house instrumental, original composition")).toBe(true);
    // With the artist Future referenced in the session, capitalising must still not strip the genre word.
    const refs = analyseReferences("Future type beat").references;
    const text = compileSunoPrompt(r.session.state, { names: forbiddenNames(refs) }).text;
    expect(text.startsWith("Original future house instrumental composition")).toBe(true);
    expect(/\bFuture\b/.test(text)).toBe(false);
  });

  it("the always-on name list changes no Blank Canvas or Randomiser prompt (seeds 11, 222, 3333 per mode)", () => {
    const states: SessionState[] = [];
    for (const mode of ["perfect", "surprise", "chaos"] as const) for (const seed of [11, 222, 3333, 5]) states.push(roll(mode, seed).session.state);
    const env = testEnv();
    let s = start("", env, "blank_canvas").session;
    for (let i = 0; i < 20 && s.state.openQuestion; i++) s = answer(s, env, 2);
    states.push(s.state);
    for (const st of states) {
      const withList = compileSunoPrompt(st, { names: forbiddenNames(st.references) }).text;
      const without = compileSunoPrompt(st, { names: [] }).text;
      expect(withList).toBe(without);
    }
  });

  it("is deterministic: same mode + seed → same blueprint and prompt", () => {
    for (const mode of ["perfect", "surprise", "chaos"] as const) {
      expect(roll(mode, 42).delivery!.C.text).toBe(roll(mode, 42).delivery!.C.text);
      expect(roll(mode, 42).delivery!.C.text).not.toBe(roll(mode, 43).delivery!.C.text);
    }
  });

  it("fresh beat: asks no question, locks all 16 departments via accepted recommendations, delivers A–E", () => {
    const r = roll("perfect", 7);
    const st = r.session.state;
    expect(st.questionsAsked).toBe(0);
    expect(CATEGORY_IDS.every((c) => st.fields[c].state === "locked" && st.fields[c].lockedFromRecommendation)).toBe(true);
    expect(CATEGORY_IDS.every((c) => st.fields[c].provenance[0]?.kind === "randomiser")).toBe(true);
    expect(st.phase).toBe("delivered");
    expect(r.delivery!.order).toEqual(["A", "B", "C", "D", "E"]);
    expect(r.versions![0]!.kind).toBe("main");
  });

  it("Perfect: sub-genre sits under the main, every pick is in-family or universal, no coherence warnings, 850–950", () => {
    for (const seed of SEEDS) {
      const r = roll("perfect", seed);
      const st = r.session.state;
      const main = ids(st, "genre")[0]!;
      expect(findCatalogueOption(ids(st, "subgenre")[0]!)!.option.mains).toContain(main);
      const f = seedFamilies(st);
      for (const c of CATEGORY_IDS.filter((x) => x !== "genre" && x !== "subgenre")) {
        for (const id of ids(st, c)) {
          const of = fams(id);
          expect(of.length === 0 || of.some((x) => f.includes(x)), `${seed} ${c} ${id}`).toBe(true);
        }
      }
      expect(ids(st, "finalDirection")).toContain("f-instrumental-only");
      expect(tagClashes(CATEGORY_IDS.flatMap((c) => ids(st, c))), `${seed} opposed tags`).toBe(0);
      const qc = qualityControl(st, null);
      expect(qc.issues.filter((i) => i.severity === "warning").map((i) => i.code), `${seed}`).toEqual([]);
      const n = r.delivery!.C.verification.count;
      expect(n, `${seed}`).toBeGreaterThanOrEqual(850);
      expect(n, `${seed}`).toBeLessThanOrEqual(950);
      expect(r.delivery!.C.countLabel).toBe(`Characters: ${n} / 1,000`);
    }
  });

  it("Surprise: exactly half of the filled departments (8 of 16) come from one contrast family outside the seed", () => {
    for (const seed of SEEDS) {
      const env = testEnv();
      const s0 = fresh(env);
      const plan = randomiseBlueprint(s0.state, "surprise", seed);
      const odd = plan.picks.filter((p) => p.unusual);
      expect(odd.length, `${seed}`).toBe(8);
      expect(plan.picks.length).toBe(16);
      expect(odd.some((p) => ["genre", "subgenre", "finalDirection"].includes(p.category))).toBe(false);
      expect(plan.families).not.toContain(plan.contrast);
      for (const p of odd) for (const id of p.optionIds) expect(fams(id).some((x) => plan.families.includes(x)), `${seed} ${id}`).toBe(false);
      for (const p of plan.picks.filter((x) => !x.unusual && x.category !== "genre" && x.category !== "subgenre"))
        for (const id of p.optionIds) expect(fams(id).length === 0 || fams(id).some((x) => plan.families.includes(x)), `${seed} ${id}`).toBe(true);
      const r = dispatch(s0, { type: "RANDOMISE", mode: "surprise", seed }, env);
      expect(qualityControl(r.session.state, null).issues.some((i) => i.code === "conflict")).toBe(false);
      expect(r.delivery!.C.verification.withinLimit).toBe(true);
      expect(r.message).toMatch(/8 of 16 departments follow/);
    }
  });

  it("Chaos: ignores families and the main/sub link, is not corrected, still ≤ 1,000, recommends high Weirdness outside the text", () => {
    let outOfFamily = 0, foreignSub = 0;
    for (const seed of SEEDS) {
      const r = roll("chaos", seed);
      const st = r.session.state;
      const f = seedFamilies(st);
      if (!findCatalogueOption(ids(st, "subgenre")[0]!)!.option.mains?.includes(ids(st, "genre")[0]!)) foreignSub++;
      for (const c of CATEGORY_IDS) for (const id of ids(st, c)) if (fams(id).length && !fams(id).some((x) => f.includes(x))) outOfFamily++;
      expect(r.delivery!.C.verification.withinLimit).toBe(true);
      expect(r.delivery!.C.text).not.toMatch(/weirdness|style influence|variety|\d+\s*%/i);
      expect(r.delivery!.D.settings[0]!.valuePercent).toBeGreaterThanOrEqual(60);
    }
    expect(outOfFamily).toBeGreaterThan(SEEDS.length * 3);
    expect(foreignSub).toBeGreaterThan(SEEDS.length / 2);
  });

  it("in-progress session: keeps locked decisions, closes the open question, stays refinable", () => {
    const env = testEnv();
    let s = start("", env).session;
    s = answer(s, env, ["mg-jazz"]);
    expect(s.state.openQuestion!.category).toBe("subgenre");
    const r = dispatch(s, { type: "RANDOMISE", mode: "perfect", seed: 99, versionNumber: 1 }, env);
    const st = r.session.state;
    expect(ids(st, "genre")).toEqual(["mg-jazz"]);
    expect(st.fields.genre.lockedFromRecommendation).toBe(false);
    expect(findCatalogueOption(ids(st, "subgenre")[0]!)!.option.mains).toContain("mg-jazz");
    expect(st.openQuestion).toBeNull();
    expect(st.questionsAsked).toBe(2);
    expect(r.message).toMatch(/1 locked decision kept/);
    // Unlock and refinement still work on a randomised blueprint.
    const u = dispatch(r.session, { type: "UNLOCK", category: "drums" }, env);
    expect(u.session.state.fields.drums.state).toBe("recommended");
    const ref = dispatch(r.session, { type: "PROMPT_REFINEMENT", parent: r.versions![0]!, symptoms: ["weak-drums"] }, env);
    expect(ref.session.state.fields.drums.state).not.toBe("locked");
  });

  it("never puts reference names in the prompt and only uses catalogue options", () => {
    for (const mode of ["perfect", "surprise", "chaos"] as const) for (const seed of SEEDS) {
      const r = roll(mode, seed);
      const text = r.delivery!.C.text;
      const hits = forbiddenNames(r.session.state.references).filter((e) => new RegExp(`\\b${e.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, e.caseSensitive ? "" : "i").test(text));
      expect(hits.map((h) => h.name), `${mode} ${seed}`).toEqual([]);
      for (const c of CATEGORY_IDS) for (const id of ids(r.session.state, c)) expect(CATALOGUE[c].some((o) => o.id === id)).toBe(true);
    }
  });
});
