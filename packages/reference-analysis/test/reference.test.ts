import { describe, expect, it } from "vitest";
import { analyseReferences, forbiddenNames, parseInput, resolveStartingMode } from "../src";

describe("starting mode", () => {
  it("resolves Blank Canvas when nothing is supplied", () => {
    expect(resolveStartingMode("")).toBe("blank_canvas");
    expect(resolveStartingMode("dark piano trap at 140")).toBe("blank_canvas");
  });
  it("resolves Reference-Led for artists, songs and patterns", () => {
    expect(resolveStartingMode("Travis Scott — MY EYES")).toBe("reference_led");
    expect(resolveStartingMode("Metro Boomin")).toBe("reference_led");
    expect(resolveStartingMode("Unknown Person — Midnight Rain")).toBe("reference_led");
    expect(resolveStartingMode("something like Somebody Obscure")).toBe("reference_led");
  });
  it("does not mistake future bass for the artist Future", () => {
    expect(resolveStartingMode("Future bass with vocal chops")).toBe("blank_canvas");
  });
});

describe("analysis", () => {
  it("prioritises the song's traits over the artist's", () => {
    const a = analyseReferences("Travis Scott — FE!N");
    expect(a.references[0]).toMatchObject({ level: "song", artist: "Travis Scott", song: "FE!N" });
    const genre = a.direction.find((d) => d.category === "subgenre")!;
    expect(genre.value.selections[0]!.optionId).toBe("g-rage-trap"); // song-level, not the artist's dark trap
    expect(a.direction.find((d) => d.category === "genre")!.value.selections[0]!.optionId).toBe("mg-trap"); // its main genre
    // Artist traits still fill categories the song does not specify.
    expect(a.direction.find((d) => d.category === "soundDesign")).toBeTruthy();
  });
  it("uses the artist's broader identity when only an artist is given", () => {
    const a = analyseReferences("Metro Boomin");
    expect(a.references[0]!.level).toBe("artist");
    expect(a.direction.find((d) => d.category === "drums")!.value.selections[0]!.optionId).toBe("d-hard-hitting");
  });
  it("blends multiple references into one direction with provenance", () => {
    const a = analyseReferences("Future — Mask Off; Joji — SLOW DANCING IN THE DARK");
    expect(a.references).toHaveLength(2);
    const refsUsed = new Set(a.direction.flatMap((d) => d.provenance.map((p) => (p.kind === "reference" ? p.referenceId : ""))));
    expect(refsUsed.size).toBe(2);
    expect(a.direction.find((d) => d.category === "melodicIdentity")!.value.selections[0]!.optionId).toBe("m-flute-lead");
  });
  it("maps unknown names generically and keeps them for the name filter", () => {
    const a = analyseReferences("Somebody Obscure — Midnight Rain");
    expect(a.references[0]).toMatchObject({ known: false, level: "unknown" });
    expect(a.direction.map((d) => d.category)).toEqual(expect.arrayContaining(["atmosphere", "soundDesign"]));
    expect(forbiddenNames(a.references).map((n) => n.name)).toEqual(expect.arrayContaining(["Somebody Obscure", "Midnight Rain"]));
  });
  it("separates concept text from references", () => {
    const p = parseInput("dark piano, Travis Scott — MY EYES");
    expect(p.references).toHaveLength(1);
    expect(p.concept).toBe("dark piano");
  });
});
