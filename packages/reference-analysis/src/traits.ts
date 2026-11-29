import type { CategoryId } from "@sonora/blueprint";
import { findCatalogueOption } from "@sonora/question-engine";
import { LIBRARY_ARTISTS } from "./library/artists";
import { LIBRARY_SONGS } from "./library/songs";

/**
 * Small curated reference-trait catalogue (Phase 1, no LLM). Traits are
 * producer-level characterisations expressed as catalogue option ids, so they
 * become recommendations on the matching question cards. They describe
 * transferable characteristics only — never lyrics, melodies or recordings.
 * Treat them as editorial approximations to be reviewed (docs/beat-builder).
 */
export interface TraitSet {
  options: Partial<Record<CategoryId, string[]>>;
  notes: Partial<Record<CategoryId, string>>;
}

export interface ArtistEntry {
  id: string;
  name: string;
  aliases: string[];
  /** Common-word names are matched case-sensitively and only filtered when referenced in the session. */
  ambiguous?: boolean;
  /**
   * Name filter: the artist name is filtered from every prompt ("always-on") unless it is
   * ambiguous or listed here; aliases are always session-only (filtered only when this
   * artist is a reference in the session). See forbiddenNames().
   */
  sessionOnly?: readonly string[];
  /** Main genre (mg-*) the entry is filed under; defaults to the first genre trait. */
  main?: string;
  traits: TraitSet;
}

export interface SongEntry {
  id: string;
  artistId: string;
  title: string;
  aliases: string[];
  /** Distinctive titles can be recognised without the artist name. */
  distinctive: boolean;
  /**
   * Name filter: song titles are session-only by default (filtered only when the song or its
   * artist is a reference). Set for titles that cannot collide with ordinary or catalogue
   * language, so they are filtered from every prompt. Aliases stay session-only.
   */
  alwaysOn?: boolean;
  traits: TraitSet;
}

/**
 * Traits are written with sub-genre ids under `genre` (they predate the
 * main/sub split). Normalise: the sub-genres move to `subgenre` and `genre`
 * gets the main genre each one sits under.
 */
const t = (options: TraitSet["options"], notes: TraitSet["notes"]): TraitSet => {
  const subs = options.genre ?? [];
  if (!subs.length || options.subgenre) return { options, notes };
  const mains = [...new Set(subs.map((id) => findCatalogueOption(id)?.option.mains?.[0]).filter((x): x is string => !!x))].slice(0, 2);
  return {
    options: { ...options, genre: mains, subgenre: subs },
    notes: { ...notes, ...(notes.genre ? { subgenre: notes.genre } : {}) },
  };
};

const CORE_ARTISTS: readonly ArtistEntry[] = [
  { id: "travis-scott", name: "Travis Scott", aliases: ["La Flame"], traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-nocturnal", "a-dreamy"], instrumentation: ["i-analogue-pads", "i-fm-bells"], drums: ["d-hard-hitting", "d-rolling-hats"], bass: ["b-long-808"], productionAesthetic: ["p-hazy", "p-dark-heavy"], soundDesign: ["s-deep-reverb", "s-vocal-ad"] },
    { genre: "psychedelic, dark trap identity", atmosphere: "hazy, late-night atmosphere", drums: "hard, saturated drums", bass: "long distorted 808s", productionAesthetic: "washed, heavy low-mids", soundDesign: "long reverb tails and vocal textures" }) },
  { id: "future", name: "Future", aliases: [], ambiguous: true, traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-nocturnal", "a-menacing"], melodicIdentity: ["m-bell-motif"], drums: ["d-rolling-hats"], bass: ["b-long-808"] },
    { genre: "dark Atlanta trap", atmosphere: "nocturnal menace", melodicIdentity: "bell-like minor motifs", drums: "rolling hi-hats", bass: "long 808s" }) },
  { id: "metro-boomin", name: "Metro Boomin", aliases: [], traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-menacing", "a-tense"], melodicIdentity: ["m-dark-choir"], instrumentation: ["i-choir", "i-strings"], drums: ["d-hard-hitting"], bass: ["b-long-808"], productionAesthetic: ["p-dark-heavy"], soundDesign: ["s-sub-drops"] },
    { genre: "cinematic dark trap", atmosphere: "tense, villainous", melodicIdentity: "dark choral and string themes", drums: "big, punchy drums", bass: "heavy 808s", soundDesign: "sub drops and impacts" }) },
  { id: "don-toliver", name: "Don Toliver", aliases: [], traits: t(
    { genre: ["g-alt-rnb", "g-dark-trap"], atmosphere: ["a-dreamy", "a-sensual"], melodicIdentity: ["m-melodic-rnb"], instrumentation: ["i-analogue-pads", "i-electric-guitar"] },
    { genre: "psychedelic R&B over trap drums", atmosphere: "dreamy and sensual", melodicIdentity: "sing-song syncopated contours" }) },
  { id: "j-cole", name: "J. Cole", aliases: ["J Cole", "Cole World"], traits: t(
    { genre: ["g-boombap"], atmosphere: ["a-warm-nostalgic", "a-intimate"], melodicIdentity: ["m-rhodes-chords"], instrumentation: ["i-rhodes", "i-felt-piano"], drums: ["d-boombap"], productionAesthetic: ["p-warm-tape"] },
    { genre: "soulful, reflective hip-hop", atmosphere: "warm and introspective", melodicIdentity: "keys-led chords", drums: "head-nod drums" }) },
  { id: "the-weeknd", name: "The Weeknd", aliases: ["Weeknd", "Abel Tesfaye"], traits: t(
    { genre: ["g-alt-rnb", "g-synthwave"], atmosphere: ["a-nocturnal", "a-melancholic"], melodicIdentity: ["m-synth-lead"], instrumentation: ["i-analogue-pads"], productionAesthetic: ["p-vintage-80s"] },
    { genre: "dark R&B with 80s synth colour", atmosphere: "nocturnal melancholy", productionAesthetic: "retro analogue sheen" }) },
  { id: "kid-cudi", name: "Kid Cudi", aliases: ["Cudi"], traits: t(
    { atmosphere: ["a-dreamy", "a-melancholic"], melodicIdentity: ["m-synth-lead"], instrumentation: ["i-analogue-pads", "i-modular"], productionAesthetic: ["p-hazy"], soundDesign: ["s-deep-reverb"] },
    { atmosphere: "spacey and introspective", melodicIdentity: "droning synth leads", productionAesthetic: "hazy, spacious mix" }) },
  { id: "joji", name: "Joji", aliases: [], traits: t(
    { genre: ["g-alt-rnb", "g-lofi"], atmosphere: ["a-melancholic", "a-intimate"], instrumentation: ["i-felt-piano", "i-analogue-pads"], productionAesthetic: ["p-hazy"], soundDesign: ["s-tape-wobble"] },
    { genre: "lo-fi leaning R&B", atmosphere: "aching, intimate", productionAesthetic: "soft, hazy texture" }) },
  { id: "xxxtentacion", name: "XXXTENTACION", aliases: ["XXXTentacion"], traits: t(
    { genre: ["g-dark-trap", "g-lofi"], atmosphere: ["a-melancholic"], melodicIdentity: ["m-piano-ostinato"], instrumentation: ["i-felt-piano"], drums: ["d-sparse"], productionAesthetic: ["p-lofi-degraded"] },
    { genre: "lo-fi emotional trap", atmosphere: "raw melancholy", melodicIdentity: "simple piano loops", drums: "sparse drums" }) },
  { id: "juice-wrld", name: "Juice WRLD", aliases: ["Juice World"], traits: t(
    { genre: ["g-pop-rap"], atmosphere: ["a-melancholic"], melodicIdentity: ["m-guitar-riff"], instrumentation: ["i-electric-guitar"], drums: ["d-punchy-kick-clap"], bass: ["b-long-808"] },
    { genre: "emo-leaning melodic rap", atmosphere: "heartbroken", melodicIdentity: "guitar-led hooks" }) },
  { id: "post-malone", name: "Post Malone", aliases: ["Posty"], traits: t(
    { genre: ["g-organic-melodic", "g-pop-rap"], atmosphere: ["a-warm-nostalgic"], instrumentation: ["i-electric-guitar"], drums: ["d-live-kit"], bass: ["b-bass-guitar"] },
    { genre: "genre-blending melodic pop-rap", instrumentation: "guitar-forward", drums: "played-feel drums" }) },
  { id: "nf", name: "NF", aliases: [], ambiguous: true, traits: t(
    { genre: ["g-cinematic", "g-pop-rap"], atmosphere: ["a-tense", "a-melancholic"], melodicIdentity: ["m-string-theme"], instrumentation: ["i-strings", "i-felt-piano"], drums: ["d-hard-hitting"] },
    { genre: "cinematic, intense rap production", atmosphere: "tense and confessional", instrumentation: "piano and strings" }) },
  { id: "drake", name: "Drake", aliases: [], sessionOnly: ["Drake"], traits: t(
    { genre: ["g-alt-rnb", "g-pop-rap"], atmosphere: ["a-nocturnal", "a-cold"], instrumentation: ["i-analogue-pads"], drums: ["d-sparse"], bass: ["b-clean-sub"], productionAesthetic: ["p-hazy"] },
    { genre: "moody, minimal R&B-rap", atmosphere: "late-night, detached", productionAesthetic: "muffled, underwater haze" }) },
  { id: "nujabes", name: "Nujabes", aliases: [], traits: t(
    { genre: ["g-lofi"], atmosphere: ["a-warm-nostalgic"], melodicIdentity: ["m-sampled-soul"], instrumentation: ["i-rhodes", "i-flute"], drums: ["d-boombap"], harmony: ["h-jazzy-ext"] },
    { genre: "jazzy instrumental hip-hop", harmony: "jazz extensions", drums: "swung, dusty drums" }) },
  { id: "daft-punk", name: "Daft Punk", aliases: [], sessionOnly: ["Daft Punk"], traits: t(
    { genre: ["g-deep-house"], melodicIdentity: ["m-vocal-chop"], drums: ["d-four-floor"], soundDesign: ["s-filter-sweeps"], mixing: ["x-sidechain"] },
    { genre: "filtered French house", soundDesign: "filter sweeps", mixing: "pumping sidechain" }) },
  { id: "hans-zimmer", name: "Hans Zimmer", aliases: ["Zimmer"], traits: t(
    { genre: ["g-cinematic"], atmosphere: ["a-tense", "a-triumphant"], instrumentation: ["i-strings", "i-brass", "i-choir"], drums: ["d-cinematic-perc"], bass: ["b-orchestral-low"], energy: ["e-crescendo"], productionAesthetic: ["p-cinematic-depth"] },
    { genre: "hybrid orchestral score", energy: "long crescendos", instrumentation: "strings, brass, choir" }) },
  { id: "burna-boy", name: "Burna Boy", aliases: [], traits: t(
    { genre: ["g-afro-fusion"], atmosphere: ["a-sensual", "a-playful"], drums: ["d-afro-perc"], instrumentation: ["i-nylon-guitar"], tempo: ["t-100-afro"] },
    { genre: "Afro-fusion", drums: "layered Afro percussion", tempo: "mid-tempo bounce" }) },
  { id: "central-cee", name: "Central Cee", aliases: ["Cench"], traits: t(
    { genre: ["g-uk-drill"], atmosphere: ["a-menacing"], melodicIdentity: ["m-guitar-riff"], drums: ["d-drill-slides"], bass: ["b-sliding-808"], tempo: ["t-144-drill"] },
    { genre: "melodic UK drill", melodicIdentity: "sampled guitar melodies", bass: "sliding 808s", tempo: "drill tempo" }) },
  { id: "pop-smoke", name: "Pop Smoke", aliases: [], sessionOnly: ["Pop Smoke"], traits: t(
    { genre: ["g-uk-drill"], atmosphere: ["a-menacing"], melodicIdentity: ["m-dark-choir"], drums: ["d-drill-slides"], bass: ["b-sliding-808"], tempo: ["t-144-drill"] },
    { genre: "Brooklyn drill", bass: "heavy sliding 808s", melodicIdentity: "dark choral samples" }) },
];

const CORE_SONGS: readonly SongEntry[] = [
  { id: "fein", artistId: "travis-scott", title: "FE!N", aliases: ["FEIN", "FE!N"], distinctive: true, alwaysOn: true, traits: t(
    { genre: ["g-rage-trap"], atmosphere: ["a-aggressive", "a-hypnotic"], drums: ["d-rolling-hats", "d-hard-hitting"], bass: ["b-long-808"], melodicIdentity: ["m-synth-lead"], energy: ["e-constant"], tempo: ["t-150-rage"] },
    { genre: "rage-leaning trap", drums: "relentless hi-hat drive", melodicIdentity: "one repeated synth figure", energy: "constant, hypnotic intensity", tempo: "fast, pushed tempo" }) },
  { id: "my-eyes", artistId: "travis-scott", title: "MY EYES", aliases: ["My Eyes"], distinctive: false, traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-nocturnal", "a-dreamy"], productionAesthetic: ["p-hazy"], soundDesign: ["s-deep-reverb"], arrangement: ["ar-beat-switch"], energy: ["e-two-peaks"] },
    { atmosphere: "hazy late-night atmosphere", arrangement: "a beat switch that reframes the second half", energy: "two distinct peaks", productionAesthetic: "washed, reverberant mix" }) },
  { id: "mask-off", artistId: "future", title: "Mask Off", aliases: [], distinctive: true, traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-hypnotic", "a-nocturnal"], melodicIdentity: ["m-flute-lead"], instrumentation: ["i-flute"], drums: ["d-halftime-swing"], bass: ["b-long-808"] },
    { melodicIdentity: "looping flute lead as the identity", drums: "laid-back, spacious pocket", atmosphere: "hypnotic" }) },
  { id: "superhero", artistId: "metro-boomin", title: "Superhero", aliases: ["Superhero (Heroes & Villains)"], distinctive: false, traits: t(
    { genre: ["g-dark-trap"], atmosphere: ["a-triumphant", "a-tense"], drums: ["d-hard-hitting"], instrumentation: ["i-strings", "i-choir"] },
    { drums: "big, punchy drum impact", atmosphere: "triumphant tension" }) },
  { id: "no-idea", artistId: "don-toliver", title: "No Idea", aliases: [], distinctive: false, traits: t(
    { genre: ["g-alt-rnb"], atmosphere: ["a-dreamy"], melodicIdentity: ["m-melodic-rnb"] },
    { melodicIdentity: "sing-song, syncopated contour", atmosphere: "dreamy" }) },
  { id: "love-yourz", artistId: "j-cole", title: "Love Yourz", aliases: ["Love Yours"], distinctive: true, alwaysOn: true, traits: t(
    { genre: ["g-boombap"], atmosphere: ["a-intimate", "a-warm-nostalgic"], melodicIdentity: ["m-piano-ostinato"], instrumentation: ["i-felt-piano"] },
    { melodicIdentity: "reflective piano-led identity", atmosphere: "intimate and warm" }) },
  { id: "call-out-my-name", artistId: "the-weeknd", title: "Call Out My Name", aliases: [], distinctive: true, traits: t(
    { genre: ["g-alt-rnb"], atmosphere: ["a-melancholic", "a-nocturnal"], tempo: ["t-68-68"], instrumentation: ["i-analogue-pads"] },
    { tempo: "slow compound-time sway", atmosphere: "wounded melancholy" }) },
  { id: "pursuit-of-happiness", artistId: "kid-cudi", title: "Pursuit of Happiness", aliases: ["Pursuit Of Happiness"], distinctive: true, traits: t(
    { atmosphere: ["a-dreamy", "a-euphoric"], instrumentation: ["i-analogue-pads"], melodicIdentity: ["m-synth-lead"] },
    { atmosphere: "floating, dreamlike lift", melodicIdentity: "airy synth lead" }) },
  { id: "slow-dancing", artistId: "joji", title: "SLOW DANCING IN THE DARK", aliases: ["Slow Dancing in the Dark"], distinctive: true, traits: t(
    { genre: ["g-alt-rnb"], atmosphere: ["a-melancholic", "a-intimate"], energy: ["e-slow-burn"] },
    { atmosphere: "restrained, aching melancholy", energy: "slow burn to a big release" }) },
  { id: "jocelyn-flores", artistId: "xxxtentacion", title: "Jocelyn Flores", aliases: [], distinctive: true, alwaysOn: true, traits: t(
    { melodicIdentity: ["m-piano-ostinato"], instrumentation: ["i-felt-piano"], atmosphere: ["a-melancholic"], drums: ["d-sparse"], productionAesthetic: ["p-lofi-degraded"] },
    { melodicIdentity: "simple, emotive piano loop", drums: "sparse, understated drums" }) },
  { id: "lucid-dreams", artistId: "juice-wrld", title: "Lucid Dreams", aliases: [], distinctive: true, traits: t(
    { melodicIdentity: ["m-guitar-riff"], instrumentation: ["i-electric-guitar"], atmosphere: ["a-melancholic"] },
    { melodicIdentity: "guitar-led melodic hook" }) },
  { id: "circles", artistId: "post-malone", title: "Circles", aliases: [], distinctive: false, traits: t(
    { genre: ["g-organic-melodic"], instrumentation: ["i-electric-guitar"], bass: ["b-bass-guitar"], drums: ["d-live-kit"], atmosphere: ["a-warm-nostalgic"] },
    { genre: "organic, live-band melodic production", bass: "melodic bass guitar" }) },
  { id: "let-you-down", artistId: "nf", title: "Let You Down", aliases: [], distinctive: true, traits: t(
    { instrumentation: ["i-felt-piano", "i-strings"], atmosphere: ["a-melancholic", "a-tense"], melodicIdentity: ["m-piano-ostinato"], drums: ["d-hard-hitting"] },
    { instrumentation: "piano and strings", atmosphere: "confessional tension" }) },
];

/** The curated reference library: the original entries plus batch 1 (src/library). */
export const ARTISTS: readonly ArtistEntry[] = [...CORE_ARTISTS, ...LIBRARY_ARTISTS];
export const SONGS: readonly SongEntry[] = [...CORE_SONGS, ...LIBRARY_SONGS];
