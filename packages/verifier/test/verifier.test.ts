import { describe, expect, it } from "vitest";
import {
  SUNO_PROMPT_CONFIG, canCopy, containsSettingsLanguage, countCharacters, filterNames, findNames,
  promptLanguageQc, stripSettingsLanguage, verifyStylePrompt,
} from "../src";

/** The illustrative compiled prompt from the SONORA product plan. */
export const PLAN_PROMPT = "Dark melodic trap instrumental, original composition, 142 BPM half-time feel in 4/4, C minor (Aeolian). Hard-hitting drums: punchy dry kick, tight layered snare-clap on beat 3, rolling 1/32 hi-hat triplets with velocity swing, sparse rimshot and shaker percussion. Long distorted 808 with pitch glides locked to the kick, saturated sub with mono low end. Lead: haunting detuned bell motif in mid register, answered by a soft felt-piano counter-melody; minor i-VI-III-VII progression with suspended tension before each hook. Wide analogue pad and filtered vinyl texture underneath, reversed cymbal risers and tape-stop transitions. Arrangement: 8-bar atmospheric intro, drums enter at hook, stripped breakdown at midpoint, final hook with extra percussion, filtered outro. Mix: clean transients, warm tape saturation, deep plate reverb on melodies, wide stereo top end, focused centred low end. Instrumental only, no vocals.";

describe("config", () => {
  it("holds the 1,000 ceiling and the 850–950 band", () => {
    expect(SUNO_PROMPT_CONFIG.maxStyleChars).toBe(1000);
    expect(SUNO_PROMPT_CONFIG.targetBand).toEqual([850, 950]);
    expect(Object.isFrozen(SUNO_PROMPT_CONFIG)).toBe(true);
  });
});

describe("verifyStylePrompt", () => {
  it("counts the illustrative plan prompt at exactly 923 characters, in band", () => {
    const v = verifyStylePrompt(PLAN_PROMPT);
    expect(v.count).toBe(923);
    expect(v.withinLimit).toBe(true);
    expect(v.inTargetBand).toBe(true);
    expect(v.label).toBe("Characters: 923 / 1,000");
  });

  it("rejects anything over 1,000", () => {
    const v = verifyStylePrompt("a".repeat(1001));
    expect(v.count).toBe(1001);
    expect(v.withinLimit).toBe(false);
    expect(verifyStylePrompt("a".repeat(1000)).withinLimit).toBe(true);
  });

  it("counts code points on NFC-normalised, trimmed text", () => {
    // "é" as e + combining acute normalises to one code point.
    expect(countCharacters("  cafe\u0301  ")).toBe(4);
    // An astral symbol is one character, not two UTF-16 units.
    expect(countCharacters("𝄞 808")).toBe(5);
    expect(countCharacters("\n\t spaces count inside  \n")).toBe("spaces count inside".length);
  });

  it("treats empty text as not deliverable", () => {
    expect(verifyStylePrompt("   ").withinLimit).toBe(false);
  });
});

describe("copy gate", () => {
  it("is enabled only for the verified, within-limit text", () => {
    const v = verifyStylePrompt(PLAN_PROMPT);
    expect(canCopy(PLAN_PROMPT, v)).toBe(true);
    expect(canCopy(PLAN_PROMPT + " extra", v)).toBe(false);
    expect(canCopy(PLAN_PROMPT, null)).toBe(false);
    const over = "x".repeat(1200);
    expect(canCopy(over, verifyStylePrompt(over))).toBe(false);
  });
});

describe("name filter", () => {
  const names = [{ name: "Travis Scott" }, { name: "MY EYES" }, { name: "Future", caseSensitive: true }, { name: "FE!N" }];
  it("strips artist and song names with their lead-ins", () => {
    const r = filterNames("hats like Travis Scott, a MY EYES-style switch, FE!N energy", names);
    expect(r.text).not.toMatch(/travis|scott|my eyes|fe!n/i);
    expect(r.removed).toEqual(expect.arrayContaining(["Travis Scott", "MY EYES", "FE!N"]));
  });
  it("keeps musical terms that share a word with an ambiguous name", () => {
    expect(filterNames("future bass chords", names).text).toBe("future bass chords");
    expect(filterNames("Future type beat drums", names).text).not.toMatch(/Future/);
  });
  it("finds names for QC", () => {
    expect(findNames("Travis Scott drums", names)).toEqual(["Travis Scott"]);
  });
});

describe("settings guard", () => {
  it("detects and strips control names and percentages", () => {
    expect(containsSettingsLanguage("weirdness 40%")).toBe(true);
    expect(stripSettingsLanguage("dusty drums, weirdness 60%, warm keys")).toBe("dusty drums, warm keys");
    expect(stripSettingsLanguage("style influence at 80 percent")).toBe("");
  });
});

describe("prompt-language QC", () => {
  it("flags vague adjectives, redundancy, names and settings", () => {
    const issues = promptLanguageQc("Epic amazing trap. Dark dark dark pads. Travis Scott drums. Weirdness 50%.", { names: [{ name: "Travis Scott" }] });
    const codes = issues.map((i) => i.code);
    expect(codes).toContain("vague-adjective");
    expect(codes).toContain("redundancy");
    expect(codes).toContain("artist-or-song-name");
    expect(codes).toContain("settings-in-prompt");
  });
  it("passes the plan prompt without errors", () => {
    expect(promptLanguageQc(PLAN_PROMPT).filter((i) => i.severity === "error")).toEqual([]);
  });
});

describe("name filter debris", () => {
  it("removes connectives left around removed names", () => {
    const names = [{ name: "Travis Scott" }, { name: "MY EYES" }, { name: "Joji" }];
    expect(filterNames("like Travis Scott on MY EYES", names).text).toBe("");
    expect(filterNames("pads from Travis Scott and Joji, with tape hiss", names).text).toBe("pads, with tape hiss");
  });
});
