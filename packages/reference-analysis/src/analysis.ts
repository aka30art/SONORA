import { CATEGORIES, CATEGORY_IDS, type CategoryId, type FieldValue, type Provenance, type ReferenceInput, type StartingMode } from "@sonora/blueprint";
import type { NameEntry } from "@sonora/verifier";
import { CATALOGUE, familiesFromText, findCatalogueOption } from "@sonora/question-engine";
import { ARTISTS, SONGS, type ArtistEntry, type SongEntry, type TraitSet } from "./traits";

function esc(s: string) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function fold(s: string) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function has(text: string, name: string, caseSensitive = false): boolean {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(fold(name)).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, caseSensitive ? "u" : "iu");
  return re.test(fold(text));
}
function strip(text: string, name: string, caseSensitive = false): string {
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${esc(fold(name)).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, caseSensitive ? "gu" : "giu");
  return fold(text).replace(re, " ");
}

const artistNames = (a: ArtistEntry) => [a.name, ...a.aliases];
const songNames = (s: SongEntry) => [s.title, ...s.aliases];
const artistById = (id: string) => ARTISTS.find((a) => a.id === id)!;

interface ParsedRef {
  raw: string;
  artist?: ArtistEntry;
  song?: SongEntry;
  unknownArtist?: string;
  unknownSong?: string;
}

const CUE = /^(?:(?:something|a beat|beat|instrumental)\s+)?(?:like|inspired by|in the style of|reference[sd]?:?|ref:?|similar to|influenced by|vibe of|sounds like)\s+(.+)$/i;
const TYPE_BEAT = /^(.+?)\s+(?:type beat|style beat|type)$/i;
const DASHED = /^(.+?)\s+[—–-]\s+(.+)$/;
const COLON = /^([^:]+):\s*(.+)$/;
const BY = /^(.+?)\s+by\s+(.+)$/i;

function matchKnown(piece: string): ParsedRef | null {
  for (const song of SONGS) {
    const artist = artistById(song.artistId);
    const artistHit = artistNames(artist).some((n) => has(piece, n, artist.ambiguous));
    const songHit = songNames(song).some((n) => has(piece, n, !artistHit && !song.distinctive));
    if (songHit && (artistHit || song.distinctive)) return { raw: piece, artist, song };
  }
  for (const artist of ARTISTS) {
    if (artist.ambiguous && new RegExp(`${esc(artist.name)}\\s+(bass|garage|funk|house|pop|wave|beats?)`, "i").test(piece)) continue;
    if (artistNames(artist).some((n) => has(piece, n, artist.ambiguous))) {
      // Artist known, song not in the catalogue: keep the song title for the name filter.
      let rest = piece;
      for (const n of artistNames(artist)) rest = strip(rest, n, artist.ambiguous);
      rest = rest.replace(/^[\s—–:,-]+|[\s—–:,-]+$/g, "").replace(/^by\s+|\s+by$/i, "").replace(/type beat|type|style/gi, "").trim();
      const looksLikeSong = DASHED.test(piece) || COLON.test(piece) || BY.test(piece);
      return { raw: piece, artist, ...(looksLikeSong && rest ? { unknownSong: rest } : {}) };
    }
  }
  return null;
}

function matchPattern(piece: string): ParsedRef | null {
  const cue = piece.match(CUE);
  const body = cue ? cue[1]!.trim() : piece;
  const known = matchKnown(body);
  if (known) return { ...known, raw: piece };
  const tb = body.match(TYPE_BEAT);
  if (tb) return { raw: piece, unknownArtist: tb[1]!.trim() };
  const d = body.match(DASHED) ?? body.match(COLON);
  if (d) return { raw: piece, unknownArtist: d[1]!.trim(), unknownSong: d[2]!.trim() };
  const by = body.match(BY);
  if (by && /^[A-Z0-9"“']/.test(by[1]!.trim())) return { raw: piece, unknownArtist: by[2]!.trim(), unknownSong: by[1]!.trim().replace(/^["“']|["”']$/g, "") };
  if (cue) return { raw: piece, unknownArtist: body };
  return null;
}

export interface ParsedInput {
  references: ParsedRef[];
  /** Text that is a concept or direct instruction, not a reference. */
  concept: string;
}

export function parseInput(input: string): ParsedInput {
  const pieces = input.split(/[;\n|+]|,\s+|\s+(?:and|x|&|vs\.?|meets)\s+(?=[A-Z0-9"“])/).map((p) => p.trim()).filter(Boolean);
  const references: ParsedRef[] = [];
  const concept: string[] = [];
  for (const piece of pieces) {
    const r = matchPattern(piece);
    if (r) references.push(r);
    else concept.push(piece);
  }
  return { references, concept: concept.join(", ") };
}

/** Rule 02: Reference-Led when any artist/song is supplied, otherwise Blank Canvas. */
export function resolveStartingMode(input: string): StartingMode {
  return parseInput(input).references.length > 0 ? "reference_led" : "blank_canvas";
}

// Generic trait mapper for names not in the curated catalogue.
const TITLE_HINTS: [RegExp, CategoryId, string, string][] = [
  [/night|midnight|dark|moon|3am|late/i, "atmosphere", "a-nocturnal", "night imagery in the title"],
  [/rain|storm|ocean|sea|wave/i, "soundDesign", "s-field-rain", "weather imagery in the title"],
  [/sad|cry|tears|alone|lonely|blue|gone|lost/i, "atmosphere", "a-melancholic", "melancholic title"],
  [/summer|sun|gold|shine|happy|party/i, "atmosphere", "a-euphoric", "bright title"],
  [/love|slow|touch|body|kiss/i, "atmosphere", "a-sensual", "intimate title"],
  [/dream|float|cloud|sky|heaven/i, "atmosphere", "a-dreamy", "dreamlike title"],
  [/war|blood|demon|devil|villain|kill/i, "atmosphere", "a-menacing", "confrontational title"],
];

function genericTraits(text: string): TraitSet {
  const options: TraitSet["options"] = {};
  const notes: TraitSet["notes"] = {};
  for (const fam of familiesFromText(text)) {
    const g = CATALOGUE.genre.find((x) => x.defines?.[0] === fam) ?? CATALOGUE.genre.find((x) => x.defines?.includes(fam));
    if (g && !(options.genre ?? []).includes(g.id)) { (options.genre ??= []).push(g.id); notes.genre = "genre word in the reference text — confirm"; }
  }
  for (const [re, cat, opt, why] of TITLE_HINTS) {
    if (re.test(text) && !(options[cat] ?? []).includes(opt)) { (options[cat] ??= []).push(opt); notes[cat] = `${why} — inferred, confirm or replace`; }
  }
  return { options, notes };
}

function mergeTraits(primary: TraitSet, fallback: TraitSet): TraitSet {
  const options: TraitSet["options"] = { ...fallback.options };
  const notes: TraitSet["notes"] = { ...fallback.notes };
  for (const c of CATEGORY_IDS) {
    if (primary.options[c]?.length) { options[c] = primary.options[c]; notes[c] = primary.notes[c] ?? notes[c]; }
  }
  return { options, notes };
}

export interface DirectionItem {
  category: CategoryId;
  value: FieldValue;
  reason: string;
  provenance: Provenance[];
}

export interface ReferenceAnalysis {
  references: ReferenceInput[];
  /** Concise initial production direction — recommendations only, never locked. */
  direction: DirectionItem[];
  summary: string[];
  concept: string;
  unknownCount: number;
}

let counter = 0;
const refId = () => `ref-${Date.now().toString(36)}-${(counter++).toString(36)}`;

/**
 * Analyse references for transferable characteristics. Song-level traits take
 * priority over artist-level traits; multiple references are blended.
 */
export function analyseReferences(input: string, idFactory: () => string = refId): ReferenceAnalysis {
  const parsed = parseInput(input);
  const refs: { ref: ReferenceInput; traits: TraitSet }[] = parsed.references.map((p) => {
    const id = idFactory();
    if (p.song && p.artist) {
      const traits = mergeTraits(p.song.traits, p.artist.traits);
      return { ref: { id, raw: p.raw, artist: p.artist.name, song: p.song.title, known: true, level: "song", traits: toNotes(traits), names: [...artistNames(p.artist), ...songNames(p.song)], ...(p.artist.ambiguous ? { ambiguousNames: [p.artist.name] } : {}) }, traits };
    }
    if (p.artist) {
      const generic = p.unknownSong ? genericTraits(p.unknownSong) : { options: {}, notes: {} };
      const traits = mergeTraits(generic, p.artist.traits);
      return { ref: { id, raw: p.raw, artist: p.artist.name, ...(p.unknownSong ? { song: p.unknownSong } : {}), known: true, level: "artist", traits: toNotes(traits), names: [...artistNames(p.artist), ...(p.unknownSong ? [p.unknownSong] : [])], ...(p.artist.ambiguous ? { ambiguousNames: [p.artist.name] } : {}) }, traits };
    }
    const traits = genericTraits(`${p.unknownArtist ?? ""} ${p.unknownSong ?? ""} ${p.raw}`);
    return { ref: { id, raw: p.raw, ...(p.unknownArtist ? { artist: p.unknownArtist } : {}), ...(p.unknownSong ? { song: p.unknownSong } : {}), known: false, level: "unknown", traits: toNotes(traits), names: [p.unknownArtist, p.unknownSong].filter((x): x is string => !!x) }, traits };
  });

  // Blend: song-level references first, then artist, then unknown.
  const order = { song: 0, artist: 1, unknown: 2 } as const;
  const ranked = [...refs].sort((a, b) => order[a.ref.level] - order[b.ref.level]);
  const direction: DirectionItem[] = [];
  for (const c of CATEGORY_IDS) {
    const meta = CATEGORIES[c];
    const max = meta.selection.kind === "single" ? 1 : meta.selection.max;
    const picks: { optionId: string; refId: string; note: string }[] = [];
    for (const { ref, traits } of ranked) {
      for (const optionId of traits.options[c] ?? []) {
        if (picks.length >= max || picks.some((p) => p.optionId === optionId)) continue;
        picks.push({ optionId, refId: ref.id, note: traits.notes[c] ?? "" });
      }
    }
    if (!picks.length) continue;
    const selections = picks.map((p) => {
      const o = findCatalogueOption(p.optionId)!.option;
      return { optionId: o.id, label: o.label, clause: o.clause, short: o.short };
    });
    const sources = [...new Set(picks.map((p) => refs.find((r) => r.ref.id === p.refId)!.ref))];
    const notes = [...new Set(picks.map((p) => p.note).filter(Boolean))];
    direction.push({
      category: c,
      value: { selections },
      reason: `From ${sources.map(label).join(" + ")}${notes.length ? `: ${notes.join("; ")}` : ""}.`,
      provenance: picks.map((p) => ({ kind: "reference" as const, referenceId: p.refId, trait: p.note || p.optionId })),
    });
  }
  const summary = direction.map((d) => `${CATEGORIES[d.category].title}: ${d.value.selections.map((s) => s.label).join(", ")}`);
  return { references: refs.map((r) => r.ref), direction, summary, concept: parsed.concept, unknownCount: refs.filter((r) => !r.ref.known).length };
}

function label(r: ReferenceInput): string {
  return [r.artist, r.song].filter(Boolean).join(" — ") || r.raw;
}

function toNotes(t: TraitSet): { category: CategoryId; note: string }[] {
  return CATEGORY_IDS.filter((c) => t.options[c]?.length).map((c) => ({ category: c, note: t.notes[c] ?? (t.options[c] ?? []).map((id) => findCatalogueOption(id)?.option.label).join(", ") }));
}

/** Every name that must never reach the compiled prompt. */
export function forbiddenNames(sessionRefs: readonly ReferenceInput[] = []): NameEntry[] {
  const out: NameEntry[] = [];
  for (const a of ARTISTS) for (const n of artistNames(a)) out.push({ name: n, caseSensitive: !!a.ambiguous });
  for (const s of SONGS) for (const n of songNames(s)) out.push({ name: n, caseSensitive: !s.distinctive });
  for (const r of sessionRefs) {
    for (const n of r.names) out.push({ name: n, caseSensitive: !!r.ambiguousNames?.includes(n) });
  }
  const seen = new Set<string>();
  return out.filter((e) => { const k = `${e.name.toLowerCase()}|${e.caseSensitive}`; if (seen.has(k)) return false; seen.add(k); return true; });
}
