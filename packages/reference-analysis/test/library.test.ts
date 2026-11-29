import { describe, expect, it } from "vitest";
import { CATEGORY_IDS, type CategoryId } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "@sonora/question-engine";
import { filterNames } from "@sonora/verifier";
import { ARTISTS, SONGS, alwaysOnNames, analyseReferences, forbiddenNames, parseInput, resolveStartingMode, sessionOnlyNames } from "../src";

/**
 * Ordinary English words that occur in library names (from the SCOWL british-english
 * word list, lower-case entries only, plus a few slang/abbreviation tokens). A name made only
 * of these words is too ordinary to be filtered from every prompt.
 */
const COMMON = new Set("a accordion adagio all alright an and angel anti appeal archangel arctic are around ascent attack awake b baby bad be beats becoming being bells better big bill black blinding bling block blues boards bob bonito boo bout box boy brothers brown bum bunny burial busy but c call calm cantaloupe cash central chameleon chase chemical chief circles city clan close club coffee congratulations could courage creep cry d daddy daft dance dancing dark day daylight digger disclosure ditto dj do does dolly don doom dot doves down drake dreams drip dynamite e ed end ending enemy enter epic essence everything exchange eyes fall feather feel feels fill first flair flame fleet flock flume for foreign foxes frank freak free freestyle from funk future g get girls glimpse glory god going gold gone good goodness guy happen happiness hard heart hell hero heroes honest horizons how humble hymnal i ice idea immaterial impala imperial in infected inner insane insanity is island it its j jay john juice k keys kid kill king know knuckles la lady last latch lemonade lens less let levitating life lights like lil line lot love loved lucid lucky m machine magnolia mane mannish march mars mask mass massive maverick max mc me metro mi midnight miles mills mind mode model money monkeys more muddy munch murder mushroom music my n name nature never nights nirvana no now ocean of off old on one only operator opus out over park party pendulum peso place plan pop post premier prince prison prodigy punk pursuit r radio ray request right road romance royals runaway s sad same sandman savage screw sex shape shutdown shy six skinny slow small smells smoke smooth so song spice spirit sprinter start steps still stomp strings stronger summer super superhero superman supreme swift t tam tame tang tarantula tear teardrop teen temperature the this three thrill thriller ti tiller time tit too tour town trees tubby twin two u ugly uncle untitled up uptown us van villains virtual waffles wanna water waters west what when whistle white winter world x ye you your yours".split(" "));

const mainOf = (a: (typeof ARTISTS)[number]) => a.main ?? a.traits.options.genre?.[0];
const catalogueTexts = (): string[] => CATEGORY_IDS.flatMap((c) => CATALOGUE[c].flatMap((o) => [o.label, o.clause, o.short, o.meaning]));
const GENRE_PHRASES = ["future house", "future bass", "future garage", "dark trap", "pop punk", "pop-punk", "acid house", "deep house", "hip-hop", "UK drill", "trip-hop", "drum & bass", "lo-fi hip-hop", "nu-disco", "big beat", "city pop", "bubblegum bass", "Jersey club", "baile funk", "chopped & screwed", "type beat", "time signature", "summer vibes", "late-night circles of sound"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

describe("reference library: data", () => {
  it("has about 150+ artists and songs, unique ids, and songs point at real artists", () => {
    expect(ARTISTS.length).toBeGreaterThanOrEqual(150);
    expect(SONGS.length).toBeGreaterThanOrEqual(150);
    expect(new Set(ARTISTS.map((a) => a.id)).size).toBe(ARTISTS.length);
    expect(new Set(SONGS.map((s) => s.id)).size).toBe(SONGS.length);
    for (const s of SONGS) expect(ARTISTS.some((a) => a.id === s.artistId), s.id).toBe(true);
  });

  it("uses only catalogue option ids, each in its own department; sub-genres sit under a listed main", () => {
    for (const e of [...ARTISTS, ...SONGS]) {
      for (const c of Object.keys(e.traits.options) as CategoryId[]) {
        expect(CATEGORY_IDS, `${e.id}: ${c}`).toContain(c);
        for (const id of e.traits.options[c] ?? []) {
          const found = findCatalogueOption(id);
          expect(found, `${e.id}: ${id}`).toBeTruthy();
          expect(found!.category, `${e.id}: ${id}`).toBe(c);
        }
      }
      const genres = e.traits.options.genre ?? [];
      for (const sub of e.traits.options.subgenre ?? []) {
        const mains = findCatalogueOption(sub)!.option.mains ?? [];
        expect(mains.some((m) => genres.includes(m)), `${e.id}: ${sub} not under ${genres.join("/")}`).toBe(true);
      }
    }
  });

  it("covers all 30 main genres with at least three artists each", () => {
    for (const g of CATALOGUE.genre) {
      const n = ARTISTS.filter((a) => mainOf(a) === g.id).length;
      expect(n, g.id).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("reference library: recognition", () => {
  it("recognises every artist by name, and every song as “Artist — Title”, without prefix collisions", () => {
    for (const a of ARTISTS) {
      const r = parseInput(a.name).references;
      expect(r.length, a.name).toBe(1);
      expect(r[0]!.artist?.id, a.name).toBe(a.id);
    }
    for (const s of SONGS) {
      const a = ARTISTS.find((x) => x.id === s.artistId)!;
      const r = parseInput(`${a.name} — ${s.title}`).references;
      expect(r.length, s.title).toBe(1);
      expect(r[0]!.song?.id, `${a.name} — ${s.title}`).toBe(s.id);
    }
  });

  it("keeps the Future rules: future bass/house are genres, “Future type beat” is the artist", () => {
    expect(resolveStartingMode("future house with vocal chops")).toBe("blank_canvas");
    expect(resolveStartingMode("Future bass, festival drop")).toBe("blank_canvas");
    expect(parseInput("Future type beat").references[0]!.artist?.id).toBe("future");
    const u = analyseReferences("Unknown — future house type beat");
    expect(u.references[0]).toMatchObject({ known: false, level: "unknown" });
    expect(u.direction.find((d) => d.category === "subgenre")!.value.selections.map((s) => s.optionId)).toContain("sg-future-house");
    expect(u.direction.find((d) => d.category === "genre")!.value.selections.map((s) => s.optionId)).toContain("mg-house");
  });
});

describe("name filter policy", () => {
  const always = alwaysOnNames();

  it("always-on names are never ambiguous, never short, and never made only of ordinary words", () => {
    for (const n of always) {
      const a = ARTISTS.find((x) => x.name === n.name);
      if (a) expect(a.ambiguous, n.name).toBeFalsy();
      expect(n.name.replace(/\s/g, "").length, n.name).toBeGreaterThanOrEqual(4);
      const toks = n.name.toLowerCase().split(/\s+/).map((t) => t.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "")).filter(Boolean);
      expect(toks.some((t) => !COMMON.has(t) && t.length > 2), `${n.name} is all ordinary words`).toBe(true);
    }
  });

  it("always-on names remove nothing from catalogue language or genre phrases (as written and capitalised)", () => {
    const texts = [...catalogueTexts(), ...GENRE_PHRASES];
    const all = [...texts, ...texts.map(cap)].join("\n");
    expect(filterNames(all, always).removed).toEqual([]);
  });

  it("core aliases and ordinary titles are session-only", () => {
    const names = always.map((n) => n.name);
    for (const n of ["Zimmer", "Cudi", "Posty", "Weeknd", "Cole World", "La Flame", "Cench", "Circles", "Superhero", "MY EYES", "No Idea", "Let You Down", "Mask Off", "Lucid Dreams", "Future", "NF", "Drake", "Time", "Ye", "Fall", "Nights", "Creep", "Stronger", "Chicago", "Summer", "Opus", "Feather", "Dior", "Sprinter", "Lemonade", "Alright", "Runaway", "360", "Ditto", "SAD!", "HUMBLE.", "a lot", "Jolene", "Gasolina"]) {
      expect(names, n).not.toContain(n);
    }
    expect(sessionOnlyNames()).toEqual(expect.arrayContaining(["Zimmer", "Circles", "Future", "Time"]));
    expect(names).toEqual(expect.arrayContaining(["Travis Scott", "Metro Boomin", "Kendrick Lamar", "Hans Zimmer", "FE!N"]));
  });

  it("a referenced artist or song is always filtered, whatever the default", () => {
    for (const s of SONGS) {
      const a = ARTISTS.find((x) => x.id === s.artistId)!;
      const refs = analyseReferences(`${a.name} — ${s.title}`).references;
      const names = forbiddenNames(refs);
      for (const n of [a.name, s.title]) {
        const out = filterNames(`Warm pads. ${n} style. Dark bass.`, names).text;
        expect(out.includes(n), `${n} survived`).toBe(false);
      }
    }
  });
});

describe("unknown-name fallback", () => {
  const ids = (input: string, c: CategoryId) => analyseReferences(input).direction.find((d) => d.category === c)?.value.selections.map((s) => s.optionId) ?? [];

  it("keeps the title hints: “Somebody Obscure — Midnight Rain” gets atmosphere and sound design", () => {
    const a = analyseReferences("Somebody Obscure — Midnight Rain");
    expect(a.references[0]!.known).toBe(false);
    expect(ids("Somebody Obscure — Midnight Rain", "atmosphere")).toContain("a-nocturnal");
    expect(ids("Somebody Obscure — Midnight Rain", "soundDesign")).toContain("s-field-rain");
  });

  it("maps style words across departments: “acid 303 techno type beat”", () => {
    const input = "acid 303 techno type beat";
    expect(parseInput(input).references[0]!.artist).toBeUndefined();
    expect(ids(input, "genre")).toContain("mg-techno");
    expect(ids(input, "bass")).toContain("b-acid-303");
    expect(ids(input, "melodicIdentity")).toContain("m-acid-line");
  });

  it("maps instruments, drums, moods and an explicit BPM", () => {
    const input = "Nobody Famous — sad rhodes with vinyl crackle at 140 bpm over a sliding 808";
    expect(ids(input, "instrumentation")).toContain("i-rhodes");
    expect(ids(input, "soundDesign")).toContain("s-vinyl");
    expect(ids(input, "atmosphere")).toContain("a-melancholic");
    expect(ids(input, "tempo")).toEqual(["t-140-halftime"]);
    expect(ids(input, "bass")).toContain("b-sliding-808");
  });

  it("a bare unknown name still counts as a reference, recommends nothing it cannot ground, and is filtered", () => {
    const a = analyseReferences("something like Somebody Obscure");
    expect(a.references).toHaveLength(1);
    expect(a.unknownCount).toBe(1);
    expect(filterNames("Somebody Obscure vibes", forbiddenNames(a.references)).text).not.toContain("Somebody Obscure");
  });

  it("recommendations carry an “inferred … confirm or replace” note", () => {
    const d = analyseReferences("acid 303 techno type beat").direction.find((x) => x.category === "bass")!;
    expect(d.reason).toMatch(/inferred.*confirm or replace/);
  });
});
