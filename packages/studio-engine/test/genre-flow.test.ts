import { describe, expect, it } from "vitest";
import { MANUAL_OPTION_ID } from "@sonora/blueprint";
import { MAIN_GENRE_IDS } from "@sonora/question-engine";
import { compileSunoPrompt } from "@sonora/prompt-compiler";
import { dispatch, type StudioSession } from "../src";
import { answer, start, testEnv } from "./helpers";

const ids = (s: StudioSession) => s.state.openQuestion!.options.filter((o) => o.kind === "option").map((o) => o.id);
const identity = (s: StudioSession) => compileSunoPrompt(s.state).text.split(",")[0];

describe("main genre → sub-genre flow", () => {
  it("Blank Canvas: Q1 every main genre, Q2 the sub-genre for the chosen main", () => {
    const env = testEnv();
    let s = start("", env).session;
    expect(s.state.openQuestion!.category).toBe("genre");
    expect(ids(s)).toEqual([...MAIN_GENRE_IDS]);
    s = answer(s, env, ["mg-trap"]);
    expect(s.state.openQuestion!.category).toBe("subgenre");
    expect(s.state.openQuestion!.number).toBe(2);
    expect(ids(s)).toContain("g-dark-trap");
    expect(ids(s)).not.toContain("g-deep-house");
  });
  it("Reference-Led never asks genre before the analysis, and never re-asks a locked one", () => {
    const env = testEnv();
    let s = start("Travis Scott — MY EYES", env).session;
    expect(s.state.openQuestion).toBeNull();
    expect(s.state.fields.genre.recommendation?.value.selections[0]!.optionId).toBe("mg-trap");
    expect(s.state.fields.subgenre.recommendation?.value.selections[0]!.optionId).toBe("g-dark-trap");
    s = dispatch(s, { type: "ACCEPT_RECOMMENDATIONS", categories: "all" }, env).session;
    expect(["genre", "subgenre"]).not.toContain(s.state.openQuestion!.category);
  });
  it("REFRESH_OPTIONS swaps the set without counting a new question; Other stays last", () => {
    const env = testEnv();
    let s = answer(answer(start("", env).session, env, ["mg-house"]), env, 1);
    const q = s.state.openQuestion!;
    const asked = s.state.questionsAsked;
    const r = dispatch(s, { type: "REFRESH_OPTIONS" }, env);
    s = r.session;
    expect(s.state.openQuestion!.id).toBe(q.id);
    expect(s.state.questionsAsked).toBe(asked);
    expect(ids(s)).not.toEqual(q.options.filter((o) => o.kind === "option").map((o) => o.id));
    expect(ids(s).length).toBeGreaterThanOrEqual(12);
    expect(s.state.openQuestion!.options.at(-1)!.id).toBe(MANUAL_OPTION_ID);
    expect(r.message).toBe("Fresh options for this question.");
    expect(() => dispatch(s, { type: "REFRESH_OPTIONS", questionId: "other" }, env)).toThrow(/Refresh does not match/);
  });
});

describe("compiler identity", () => {
  it("main only → the main genre clause", () => {
    const env = testEnv();
    const s = answer(start("", env).session, env, ["mg-trap"]);
    expect(identity(s)).toBe("Trap beat");
  });
  it("sub-genre only → the sub-genre clause", () => {
    const env = testEnv();
    let s = start("", env).session;
    s = dispatch(s, { type: "SKIP" }, env).session;
    expect(s.state.openQuestion!.category).toBe("subgenre");
    s = answer(s, env, ["g-dark-trap"]);
    expect(identity(s)).toBe("Dark melodic trap beat");
  });
  it("main and its sub → the sub alone (the main is implied)", () => {
    const env = testEnv();
    const s = answer(answer(start("", env).session, env, ["mg-trap"]), env, ["g-dark-trap"]);
    expect(identity(s)).toBe("Dark melodic trap beat");
  });
  it("two mains, one sub → sub plus the unimplied main as a hybrid", () => {
    const env = testEnv();
    const s = answer(answer(start("", env).session, env, ["mg-trap", "mg-jazz"]), env, ["g-dark-trap"]);
    expect(identity(s)).toBe("Dark melodic trap and jazz/neo-soul hybrid beat");
  });
});
