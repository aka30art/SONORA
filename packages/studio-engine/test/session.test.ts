import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, MANUAL_OPTION_LABEL, MAX_QUESTIONS, RuleViolation, applyEvent, replay } from "@sonora/blueprint";
import { CATALOGUE, buildQuestion, conflictsWithin } from "@sonora/question-engine";
import { canCopy, containsSettingsLanguage, findNames, verifyStylePrompt } from "@sonora/verifier";
import { INSTRUMENTAL_CLAUSE, compileSunoPrompt } from "@sonora/prompt-compiler";
import { STUDIO_COMMANDS, SYMPTOMS, dispatch, namesFor, type StudioSession } from "../src";
import { answer, run, start, testEnv } from "./helpers";

function assertQuestionRules(s: StudioSession) {
  const q = s.state.openQuestion;
  if (!q) return;
  const meaningful = q.options.filter((o) => o.kind === "option");
  expect(meaningful.length, q.category).toBeGreaterThanOrEqual(12);
  expect(q.options[q.options.length - 1]!.label).toBe(MANUAL_OPTION_LABEL);
  expect(q.options.filter((o) => o.kind === "manual")).toHaveLength(1);
}

/** Walk a whole session, checking the rules at every step. */
function walk(s: StudioSession, env: ReturnType<typeof testEnv>, pick: (cat: string) => number | string[] = () => 2) {
  const seen: string[] = [];
  let guard = 0;
  while (s.state.openQuestion && guard++ < 30) {
    assertQuestionRules(s);
    expect(seen).not.toContain(s.state.openQuestion.category); // never re-asked
    seen.push(s.state.openQuestion.category);
    s = answer(s, env, pick(s.state.openQuestion.category));
  }
  return { s, seen };
}

/** A realistic dark trap session used for delivery checks. */
const TRAP: Record<string, string[]> = {
  genre: ["mg-trap"], subgenre: ["g-dark-trap", "sg-cinematic-trap"], tempo: ["t-142-halftime"], instrumentation: ["i-felt-piano", "i-analogue-pads"],
  drums: ["d-punchy-kick-clap", "d-rolling-hats", "d-rimshot-shaker"], melodicIdentity: ["m-bell-motif"], bass: ["b-long-808", "b-saturated-sub"],
  atmosphere: ["a-nocturnal", "a-melancholic"], arrangement: ["ar-atmos-intro", "ar-drums-hook", "ar-mid-breakdown"], soundDesign: ["s-vinyl", "s-risers", "s-tape-stop"],
  harmony: ["h-aeolian"], productionAesthetic: ["p-warm-tape"], melodicArrangement: ["ma-counter-piano"], mixing: ["x-clean-transients", "x-wide-top"],
  energy: ["e-peak-release"], finalDirection: ["f-instrumental-only"],
};

describe("one question at a time", () => {
  it("exposes exactly one open question and refuses a second", () => {
    const env = testEnv();
    const { session } = start("", env);
    expect(session.state.openQuestion).not.toBeNull();
    const extra = buildQuestion(session.state, "tempo", "x", { id: "q_extra" });
    expect(() => dispatch(session, { type: "NEXT_QUESTION" }, env)).not.toThrow();
    expect(dispatch(session, { type: "NEXT_QUESTION" }, env).session.state.openQuestion!.id).toBe(session.state.openQuestion!.id);
    expect(() => applyEvent(session.state, { type: "QuestionAsked", at: "t", question: extra })).toThrow(/one-question-at-a-time/);
  });
});

describe("Blank Canvas session", () => {
  it("assumes nothing, opens with genre and stays within 20 questions", () => {
    const env = testEnv();
    const first = start("", env).session;
    expect(first.state.startingMode).toBe("blank_canvas");
    expect(first.state.openQuestion!.category).toBe("genre");
    expect(CATEGORY_IDS.every((c) => first.state.fields[c].state === "empty")).toBe(true);
    const { s } = walk(first, env, (c) => TRAP[c] ?? 1);
    expect(s.state.questionsAsked).toBeLessThanOrEqual(MAX_QUESTIONS);
    expect(s.state.phase).toBe("review");
  });

  it("cap of 20: a full trap walk asks all 16 categories, beyond question 15, Final Direction last", () => {
    const env = testEnv();
    expect(MAX_QUESTIONS).toBe(20);
    const { s, seen } = walk(start("", env).session, env, (c) => TRAP[c] ?? 1);
    expect(seen.slice(0, 2)).toEqual(["genre", "subgenre"]);
    expect(new Set(seen)).toEqual(new Set(CATEGORY_IDS));
    expect(s.state.questionsAsked).toBe(16);
    expect(seen.at(-1)).toBe("finalDirection");
  });

  it("delivers A–E with a verified prompt in the 850–950 band", () => {
    const env = testEnv();
    const { s } = walk(start("", env).session, env, (c) => TRAP[c] ?? 1);
    const r = dispatch(s, { type: "SUNO_PROMPT" }, env);
    const d = r.delivery!;
    expect(d.order).toEqual(["A", "B", "C", "D", "E"]);
    expect(d.A.text.length).toBeGreaterThanOrEqual(2);
    expect(d.A.text.length).toBeLessThanOrEqual(4);
    const v = verifyStylePrompt(d.C.text);
    expect(d.C.verification.count).toBe(v.count);
    expect(d.C.countLabel).toBe(`Characters: ${v.count} / 1,000`);
    expect(v.count).toBeGreaterThanOrEqual(850);
    expect(v.count).toBeLessThanOrEqual(950);
    expect(d.C.copyEnabled).toBe(true);
    expect(canCopy(d.C.text + "!", d.C.verification)).toBe(false);
    expect(d.D.settings.map((x) => x.name)).toEqual(["Weirdness", "Style Influence", "Variety"]);
    expect(d.D.settings.find((x) => x.name === "Variety")!.label).toMatch(/if available/);
    for (const st of d.D.settings) {
      expect(st.reason.length).toBeGreaterThan(10);
      expect(d.C.text).not.toContain(`${st.valuePercent}%`);
    }
    expect(containsSettingsLanguage(d.C.text)).toBe(false);
    expect(d.C.text.endsWith(INSTRUMENTAL_CLAUSE)).toBe(true);
    expect(d.B.sections.length).toBeGreaterThan(3);
    expect(r.versions![0]!.verifiedCount).toBe(v.count);
  });
});

describe("rules hold across every genre family", () => {
  it("≥ 12 options, Other last, ≤ 20 questions, never re-asking, for every Q1 genre", () => {
    for (const g of CATALOGUE.genre) {
      const env = testEnv();
      const { s } = walk(start("", env).session, env, (c) => (c === "genre" ? [g.id] : 3));
      expect(s.state.questionsAsked, g.id).toBeLessThanOrEqual(MAX_QUESTIONS);
      const r = dispatch(s, { type: "SUNO_PROMPT" }, env);
      expect(r.delivery!.C.verification.withinLimit, g.id).toBe(true);
      expect(r.delivery!.C.verification.count, g.id).toBeLessThanOrEqual(1000);
    }
  });
});

describe("confirm-to-lock", () => {
  it("selection alone never locks, and pending values are never compiled", () => {
    const env = testEnv();
    let s = start("", env).session;
    const q = s.state.openQuestion!;
    s = dispatch(s, { type: "SELECT", questionId: q.id, optionIds: ["mg-drill"] }, env).session;
    expect(s.state.fields.genre.state).toBe("pending");
    expect(s.state.openQuestion!.id).toBe(q.id); // no next question until Confirm
    expect(compileSunoPrompt(s.state).text).not.toMatch(/drill/i);
    s = dispatch(s, { type: "CHANGE" }, env).session;
    expect(s.state.fields.genre.state).toBe("empty");
    s = dispatch(s, { type: "SELECT", questionId: q.id, optionIds: ["mg-drill"] }, env).session;
    s = dispatch(s, { type: "CONFIRM" }, env).session;
    expect(s.state.fields.genre.state).toBe("locked");
    expect(s.state.fields.genre.lockedAt).toBeTruthy();
  });

  it("Producer Mode proposes but never locks", () => {
    const env = testEnv();
    let s = answer(start("", env).session, env, ["mg-house"]);
    s = dispatch(s, { type: "PRODUCER_MODE", enabled: true, scope: ["soundDesign", "mixing"] }, env).session;
    expect(s.state.fields.soundDesign.state).toBe("recommended");
    expect(s.state.fields.mixing.state).toBe("recommended");
    expect(CATEGORY_IDS.filter((c) => s.state.fields[c].state === "locked")).toEqual(["genre"]);
    expect(compileSunoPrompt(s.state).text).not.toMatch(/sidechain|filter sweep/i);
    s = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: ["mixing"] }, env).session;
    expect(s.state.fields.mixing.state).toBe("locked");
    expect(s.state.fields.mixing.lockedFromRecommendation).toBe(true);
    expect(s.state.fields.soundDesign.state).toBe("recommended");
    // Delegated categories are not asked as questions.
    const { seen } = walk(s, env, () => 1);
    expect(seen).not.toContain("soundDesign");
  });

  it("direct instructions are mapped, then locked only when the mapping is confirmed", () => {
    const env = testEnv();
    let s = start("", env).session;
    s = dispatch(s, { type: "DIRECT", text: "UK drill at 144 bpm, sliding 808s, no vocals" }, env).session;
    expect(s.state.pendingMapping?.categories).toEqual(expect.arrayContaining(["genre", "tempo", "bass", "finalDirection"]));
    expect(CATEGORY_IDS.some((c) => s.state.fields[c].state === "locked")).toBe(false);
    s = dispatch(s, { type: "CONFIRM_MAPPING" }, env).session;
    for (const c of ["genre", "tempo", "bass", "finalDirection"] as const) expect(s.state.fields[c].state).toBe("locked");
    expect(s.state.openQuestion?.category).not.toBe("genre");
  });

  it("an idea typed on the start screen becomes a proposed mapping, not a lock", () => {
    const env = testEnv();
    const s = start("lo-fi hip-hop with Rhodes, 84 bpm swung", env).session;
    expect(s.state.startingMode).toBe("blank_canvas");
    expect(s.state.pendingMapping).not.toBeNull();
    expect(CATEGORY_IDS.some((c) => s.state.fields[c].state === "locked")).toBe(false);
  });
});

describe("Reference-Led session", () => {
  it("starts from the reference, never asks genre first, and keeps names out of the prompt", () => {
    const env = testEnv();
    let s = start("Travis Scott — MY EYES", env).session;
    expect(s.state.startingMode).toBe("reference_led");
    expect(s.state.openQuestion).toBeNull(); // analysis is shown first
    expect(s.state.fields.arrangement.recommendation?.value.selections[0]!.optionId).toBe("ar-beat-switch"); // song-level trait
    expect(CATEGORY_IDS.some((c) => s.state.fields[c].state === "locked")).toBe(false); // nothing locked yet
    s = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: ["genre", "atmosphere", "drums", "bass", "arrangement", "productionAesthetic", "soundDesign"] }, env).session;
    expect(s.state.openQuestion).not.toBeNull();
    expect(s.state.openQuestion!.category).not.toBe("genre");
    // Manual text that names the reference must still not reach the prompt.
    const q = s.state.openQuestion!;
    s = dispatch(s, { type: "SELECT", questionId: q.id, optionIds: [q.options[0]!.id] }, env).session;
    s = dispatch(s, { type: "MANUAL", category: q.category, questionId: q.id, text: "like Travis Scott on MY EYES, La Flame style", mode: "supplement" }, env).session;
    s = dispatch(s, { type: "CONFIRM" }, env).session;
    const { s: done } = walk(s, env, () => 2);
    const d = dispatch(done, { type: "SUNO_PROMPT" }, env).delivery!;
    expect(d.C.text).not.toMatch(/travis|scott|my eyes|la flame/i);
    expect(findNames(d.C.text, namesFor(done.state))).toEqual([]);
    expect(d.C.verification.withinLimit).toBe(true);
    expect(d.E.notes.join(" ")).toMatch(/inspiration/);
  });

  it("REFERENCE MODE mid-session refines without touching locks", () => {
    const env = testEnv();
    let s = answer(start("", env).session, env, ["mg-hiphop"]);
    const before = structuredClone(s.state.fields.genre);
    s = dispatch(s, { type: "REFERENCE_MODE", input: "Nujabes" }, env).session;
    expect(s.state.fields.genre).toEqual(before);
    expect(s.state.fields.harmony.state).toBe("recommended");
    expect(s.state.references).toHaveLength(1);
  });
});

describe("Manual Mode", () => {
  it("asks only gap questions for crucial fields", () => {
    const env = testEnv();
    let s = start("", env).session;
    s = dispatch(s, { type: "MANUAL_MODE", enabled: true }, env).session;
    const { seen } = walk(s, env, () => 1);
    expect(seen.every((c) => ["genre", "subgenre", "tempo", "instrumentation"].includes(c))).toBe(true);
  });
});

describe("Prompt Refinement", () => {
  it("reopens only the affected fields, preserves other locks, re-verifies and diffs", () => {
    const env = testEnv();
    let { s } = (() => { const st = start("", env).session; return walk(st, env, (c) => (["genre", "subgenre", "tempo", "drums", "bass"].includes(c) ? TRAP[c]! : 1)); })();
    const first = dispatch(s, { type: "SUNO_PROMPT" }, env);
    s = first.session;
    const v1 = first.versions![0]!;
    const lockedBefore = CATEGORY_IDS.filter((c) => s.state.fields[c].state === "locked");
    const sym = SYMPTOMS.find((x) => x.id === "repetitive-arrangement")!;
    s = dispatch(s, { type: "PROMPT_REFINEMENT", parent: v1, symptoms: [sym.id] }, env).session;
    for (const c of lockedBefore) {
      if (sym.affects.includes(c)) expect(s.state.fields[c].state).not.toBe("locked");
      else expect(s.state.fields[c].state, c).toBe("locked");
    }
    // Cap reached (20 asked): fixes come back as recommendations to accept.
    expect(s.state.questionsAsked).toBeLessThanOrEqual(MAX_QUESTIONS);
    s = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: sym.affects }, env).session;
    const second = dispatch(s, { type: "SUNO_PROMPT", versionNumber: 2 }, env);
    const v2 = second.versions![0]!;
    expect(v2.kind).toBe("refinement");
    expect(v2.parentVersionId).toBe(v1.id);
    expect(v2.withinLimit).toBe(true);
    expect(verifyStylePrompt(v2.stylePrompt).count).toBe(v2.verifiedCount);
    expect(v2.stylePrompt).not.toBe(v1.stylePrompt);
  });
});

describe("Prompt Variations", () => {
  it("creates 2–4 verified siblings that vary only the chosen categories", () => {
    const env = testEnv();
    const { s } = walk(start("", env).session, env, (c) => TRAP[c] ?? 1);
    const r1 = dispatch(s, { type: "SUNO_PROMPT" }, env);
    const parent = r1.versions![0]!;
    const r = dispatch(r1.session, { type: "PROMPT_VARIATIONS", parent, categories: ["drums", "atmosphere"], count: 3, startNumber: 2 }, env);
    expect(r.versions).toHaveLength(3);
    for (const v of r.versions!) {
      expect(v.kind).toBe("variation");
      expect(v.withinLimit).toBe(true);
      expect(verifyStylePrompt(v.stylePrompt).count).toBe(v.verifiedCount);
      for (const c of CATEGORY_IDS) {
        if (["drums", "atmosphere"].includes(c)) continue;
        expect(v.blueprintSnapshot[c].value, c).toEqual(r1.session.state.fields[c].value);
      }
    }
    expect(new Set(r.versions!.map((v) => v.stylePrompt)).size).toBe(3);
    expect(dispatch(r1.session, { type: "PROMPT_VARIATIONS", parent, categories: ["drums"], count: 9, startNumber: 2 }, env).versions).toHaveLength(4);
    const promoted = dispatch(r1.session, { type: "PROMOTE_VARIATION", variation: r.versions![0]! }, env).session;
    expect(promoted.state.fields.drums.value).toEqual(r.versions![0]!.blueprintSnapshot.drums.value);
  });
});

describe("compiler guarantees", () => {
  it("never inserts settings into the prompt, even when the user types them", () => {
    const env = testEnv();
    let s = start("", env).session;
    const q = s.state.openQuestion!;
    s = dispatch(s, { type: "SELECT", questionId: q.id, optionIds: ["mg-trap"] }, env).session;
    s = dispatch(s, { type: "MANUAL", category: "genre", questionId: q.id, text: "weirdness 70%, style influence 90 percent, with eerie choirs", mode: "supplement" }, env).session;
    s = dispatch(s, { type: "CONFIRM" }, env).session;
    const text = compileSunoPrompt(s.state).text;
    expect(containsSettingsLanguage(text)).toBe(false);
    expect(text).toMatch(/eerie choirs/);
  });

  it("trims by priority but never trims the instrumental-only instruction", () => {
    const env = testEnv();
    let s = start("", env).session;
    const long = "with an extended description of layered textures that keeps going for a long while to force trimming";
    let guard = 0;
    while (s.state.openQuestion && guard++ < 20) {
      const q = s.state.openQuestion;
      const max = q.selection.kind === "single" ? 1 : q.selection.max;
      const ids = q.category === "finalDirection" ? ["f-instrumental-only", "f-no-samples"] : q.options.filter((o) => o.kind === "option").reduce<string[]>((acc, o) => (acc.length < max && conflictsWithin([...acc, o.id]).length === 0 ? [...acc, o.id] : acc), []);
      s = dispatch(s, { type: "SELECT", questionId: q.id, optionIds: ids }, env).session;
      s = dispatch(s, { type: "MANUAL", category: q.category, questionId: q.id, text: long, mode: "supplement" }, env).session;
      s = dispatch(s, { type: "CONFIRM" }, env).session;
    }
    const c = compileSunoPrompt(s.state);
    expect(c.trimLog.length).toBeGreaterThan(0);
    expect(c.verification.withinLimit).toBe(true);
    expect(c.verification.count).toBeLessThanOrEqual(1000);
    expect(c.levels.instrumental).toBe(0);
    expect(c.text.endsWith(INSTRUMENTAL_CLAUSE)).toBe(true);
    // Identity survives every trim.
    expect(c.levels.identity).toBeLessThanOrEqual(2);
  });
});

describe("commands", () => {
  it("defines all ten master-prompt commands", () => {
    expect(STUDIO_COMMANDS).toEqual(["NEW BEAT", "PRODUCER MODE", "MANUAL MODE", "REFERENCE MODE", "BEAT BLUEPRINT", "SUNO PROMPT", "PROMPT REFINEMENT", "PROMPT VARIATIONS", "QUALITY CONTROL", "RANDOMISER", "RESET"]);
  });
  it("BEAT BLUEPRINT splits confirmed from recommended; QUALITY CONTROL covers all domains", () => {
    const env = testEnv();
    let s = start("Hans Zimmer", env).session;
    s = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: ["genre"] }, env).session;
    const bp = dispatch(s, { type: "BEAT_BLUEPRINT" }, env).blueprint!;
    const identity = bp.find((x) => x.id === "trackIdentity")!;
    expect(identity.recommended.some((i) => i.status === "recommendation-accepted")).toBe(true);
    expect(bp.flatMap((x) => x.recommended).some((i) => i.status === "recommendation-open")).toBe(true);
    const qc = dispatch(s, { type: "QUALITY_CONTROL" }, env).qc!;
    expect(Object.keys(qc.byDomain)).toEqual(expect.arrayContaining(["rhythm", "harmony", "melody", "low-end", "instrumentation", "sound-design", "arrangement", "production", "prompt-language"]));
  });
  it("QUALITY CONTROL flags musical conflicts", () => {
    const env = testEnv();
    const pick: Record<string, string[]> = { genre: ["mg-lofi"], subgenre: ["g-lofi"], tempo: ["t-70-laidback"], drums: ["d-rolling-hats"], productionAesthetic: ["p-crisp-modern"], soundDesign: ["s-vinyl"] };
    const { s } = walk(start("", env).session, env, (c) => pick[c] ?? 1);
    const qc = dispatch(s, { type: "QUALITY_CONTROL" }, env).qc!;
    expect(qc.issues.map((i) => i.code)).toEqual(expect.arrayContaining(["hat-rate", "lofi-vs-crisp"]));
  });
  it("RESET clears creative selections for the session only", () => {
    const env = testEnv();
    let s = answer(start("", env).session, env, ["mg-drill"]);
    s = dispatch(s, { type: "RESET" }, env).session;
    expect(CATEGORY_IDS.every((c) => s.state.fields[c].state === "empty")).toBe(true);
    expect(s.state.questionsAsked).toBe(1);
    expect(s.state.openQuestion!.category).toBe("genre");
  });
  it("the stored event log replays to the same state", () => {
    const env = testEnv();
    const { s } = walk(start("Future — Mask Off", env).session, env);
    const s2 = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: "all" }, env).session;
    expect(replay(s2.events)).toEqual(s2.state);
  });
  it("refuses contradictory selections within one question", () => {
    const env = testEnv();
    let s = start("", env).session;
    s = dispatch(s, { type: "DIRECT", text: "dark melodic trap" }, env).session;
    s = dispatch(s, { type: "CONFIRM_MAPPING" }, env).session;
    while (s.state.openQuestion && s.state.openQuestion.category !== "bass") s = dispatch(s, { type: "SKIP" }, env).session;
    expect(s.state.openQuestion?.category).toBe("bass");
    expect(() => dispatch(s, { type: "SELECT", questionId: s.state.openQuestion!.id, optionIds: ["b-long-808", "b-short-808"] }, env)).toThrow(/contradiction/);
  });
  it("rule violations are thrown, never silently applied", () => {
    const env = testEnv();
    const s = start("", env).session;
    expect(() => dispatch(s, { type: "SELECT", questionId: s.state.openQuestion!.id, optionIds: ["nope"] }, env)).toThrow(RuleViolation);
  });
});
