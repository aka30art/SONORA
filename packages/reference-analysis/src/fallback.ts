import { CATEGORIES, CATEGORY_IDS, type CategoryId } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "@sonora/question-engine";
import type { TraitSet } from "./traits";

/**
 * Smarter fallback for references that are not in the curated library: the
 * reference text (unknown artist, unknown song title, raw input) is matched
 * against a dictionary built from the catalogue itself (labels, short forms and
 * clauses) plus a curated list of common style, instrument, drum, bass, mood and
 * tempo words. Every hit maps onto an existing catalogue option id and becomes a
 * recommendation only ("inferred, confirm or replace"). Nothing is fetched.
 */

interface Entry { phrase: string; category: CategoryId; optionId: string }

/** Lower-case, accent-free, hyphens/underscores as spaces, "&" spaced. */
export function normalise(text: string): string {
  return text
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[‐-―_\-/]+/g, " ")
    .replace(/&/g, " & ")
    .replace(/[“”"'’()[\],.!?:;]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Single words too vague (or too name-like) to infer from on their own. */
const STOP = new Set([
  "wave", "trot", "bounce", "classic", "minimal", "sparse", "warm", "cold", "dark", "clean", "modern", "vintage", "original",
  "space", "deep", "hard", "soft", "slow", "fast", "live", "club", "future", "street", "night", "summer", "rain", "dream",
  "love", "gold", "blue", "lost", "home", "light", "fire", "heaven", "drive", "rise", "high", "low", "free", "wild",
  "simple", "tight", "big", "short", "loud", "raw", "pure", "gentle", "steady", "full", "open", "lush", "bright", "heavy",
]);

/** Tempo options for a BPM number in the text. */
const BPM_BANDS: [number, number, string][] = [
  [60, 66, "t-60-ballad"], [67, 76, "t-70-laidback"], [77, 86, "t-80-swung"], [87, 97, "t-90-boombap"], [98, 109, "t-100-afro"],
  [110, 118, "t-112-disco"], [119, 124, "t-122-house"], [125, 130, "t-125-techno"], [131, 135, "t-132-2step"], [136, 139, "t-138-trance"],
  [140, 141, "t-140-halftime"], [142, 146, "t-144-drill"], [147, 165, "t-150-rage"], [166, 180, "t-174-dnb"], [181, 200, "t-180-punk"],
];

/** Curated synonyms: common words for things the catalogue names differently. Existing option ids only. */
const SYNONYMS: [string, string[]][] = [
  // Genres and scenes
  ["hip hop", ["mg-hiphop"]], ["rap", ["mg-hiphop"]], ["boom bap", ["g-boombap"]], ["boombap", ["g-boombap"]],
  ["rnb", ["mg-rnb"]], ["r & b", ["mg-rnb"]], ["soul", ["mg-rnb"]], ["pop", ["mg-pop"]], ["kpop", ["mg-kpop"]], ["k pop", ["mg-kpop"]],
  ["dnb", ["g-dnb"]], ["drum and bass", ["g-dnb"]], ["drum n bass", ["g-dnb"]], ["jungle", ["g-dnb"]],
  ["ukg", ["mg-ukg"]], ["garage", ["mg-ukg"]], ["2 step", ["sg-2step"]], ["two step", ["sg-2step"]],
  ["lofi", ["mg-lofi"]], ["lo fi", ["mg-lofi"]], ["chillhop", ["sg-chillhop"]], ["edm", ["sg-big-room"]],
  ["afrobeat", ["mg-afrobeats"]], ["afro", ["mg-afrobeats"]], ["piano house", ["mg-house"]],
  ["metal", ["sg-heavy-metal"]], ["punk", ["sg-punk"]], ["emo", ["sg-emo"]], ["ska", ["sg-ska"]], ["dub", ["sg-dub"]],
  ["idm", ["sg-idm"]], ["ebm", ["sg-ebm"]], ["orchestral", ["mg-cinematic"]], ["film score", ["sg-film-score"]], ["soundtrack", ["mg-cinematic"]],
  ["acoustic", ["mg-folk"]], ["singer songwriter", ["sg-singer-songwriter"]], ["worship", ["sg-praise-worship"]], ["church", ["mg-gospel"]],
  ["bossa", ["sg-bossa-nova"]], ["baile", ["mg-baile"]], ["phonk", ["mg-phonk"]], ["reggaeton", ["sg-reggaeton"]],
  // Instruments and palette
  ["piano", ["i-grand-piano"]], ["keys", ["i-rhodes"]], ["rhodes", ["i-rhodes"]], ["wurlitzer", ["i-wurlitzer"]], ["organ", ["i-organ"]],
  ["guitar", ["i-electric-guitar"]], ["acoustic guitar", ["i-acoustic-guitar"]], ["nylon", ["i-nylon-guitar"]], ["strings", ["i-strings"]],
  ["violin", ["m-violin-lead"]], ["cello", ["i-strings"]], ["choir", ["i-choir"]], ["flute", ["i-flute"]], ["sax", ["i-saxophone"]],
  ["saxophone", ["i-saxophone"]], ["trumpet", ["i-muted-trumpet"]], ["horns", ["i-brass"]], ["brass", ["i-brass"]], ["harp", ["i-harp"]],
  ["kalimba", ["i-kalimba"]], ["sitar", ["i-sitar"]], ["accordion", ["i-accordion"]], ["banjo", ["i-banjo-mandolin"]], ["mandolin", ["i-banjo-mandolin"]],
  ["harmonica", ["i-harmonica"]], ["vibraphone", ["i-vibraphone"]], ["marimba", ["m-pluck"]], ["steel drum", ["i-steel-drums"]],
  ["vocoder", ["i-vocoder"]], ["talkbox", ["m-talkbox"]], ["talk box", ["m-talkbox"]], ["bells", ["m-bell-motif"]], ["pads", ["i-analogue-pads"]],
  ["synth", ["i-analogue-pads"]], ["synths", ["i-analogue-pads"]], ["supersaw", ["i-supersaw"]], ["arp", ["m-arp"]], ["arpeggio", ["m-arp"]],
  ["sample", ["m-sampled-soul"]], ["samples", ["m-sampled-soul"]], ["vocal chop", ["m-vocal-chop"]], ["vocal chops", ["m-vocal-chop"]],
  ["whistle", ["m-whistle-lead"]], ["cowbell", ["m-cowbell-melody"]], ["chiptune", ["m-chiptune-lead"]], ["8 bit", ["m-chiptune-lead"]],
  // Drums and bass
  ["808", ["b-long-808"]], ["808s", ["b-long-808"]], ["sliding 808", ["b-sliding-808"]], ["hi hats", ["d-rolling-hats"]], ["hats", ["d-rolling-hats"]],
  ["breakbeat", ["d-breakbeat"]], ["breaks", ["d-breakbeat"]], ["amen", ["d-amen-break"]], ["four on the floor", ["d-four-floor"]],
  ["909", ["d-909-house"]], ["live drums", ["d-live-kit"]], ["percussion", ["d-afro-perc"]], ["congas", ["i-congas-bongos"]], ["bongos", ["i-congas-bongos"]],
  ["dembow", ["d-dembow"]], ["one drop", ["d-one-drop"]], ["shuffle", ["d-blues-shuffle"]], ["brushes", ["d-brushed-jazz"]],
  ["sub", ["b-clean-sub"]], ["sub bass", ["b-clean-sub"]], ["bassline", ["b-synth-bass"]], ["reese", ["b-reese"]], ["wobble", ["b-wobble"]],
  ["303", ["b-acid-303"]], ["acid 303", ["b-acid-303", "m-acid-line"]], ["slap bass", ["b-slap-bass"]], ["upright", ["b-upright"]],
  ["walking bass", ["b-walking"]], ["log drum", ["b-log-drum"]], ["bass guitar", ["b-bass-guitar"]],
  // Sound design and production
  ["vinyl", ["s-vinyl"]], ["crackle", ["s-vinyl"]], ["tape", ["p-warm-tape"]], ["cassette", ["p-cassette-4track"]], ["reverb", ["s-deep-reverb"]],
  ["delay", ["s-ping-pong"]], ["glitch", ["s-glitch-fx"]], ["glitchy", ["s-glitch-fx"]], ["distorted", ["p-blown-out"]], ["distortion", ["p-blown-out"]],
  ["sidechain", ["x-sidechain"]], ["risers", ["s-noise-risers"]], ["field recording", ["s-field-rain"]], ["birdsong", ["s-nature"]],
  ["hazy", ["p-hazy"]], ["gritty", ["p-gritty"]], ["polished", ["p-polished-radio"]], ["80s", ["p-vintage-80s"]], ["70s", ["p-70s-studio"]],
  ["90s", ["p-90s-rave"]], ["retro", ["p-vintage-80s"]], ["bedroom", ["p-bedroom-diy"]],
  // Moods
  ["sad", ["a-melancholic"]], ["moody", ["a-melancholic"]], ["melancholy", ["a-melancholic"]], ["chill", ["a-peaceful"]], ["calm", ["a-peaceful"]],
  ["happy", ["a-euphoric"]], ["uplifting", ["a-euphoric"]], ["epic", ["a-triumphant"]], ["spooky", ["a-eerie"]], ["creepy", ["a-eerie"]],
  ["scary", ["a-eerie"]], ["horror", ["a-eerie"]], ["angry", ["a-aggressive"]], ["evil", ["a-menacing"]], ["sexy", ["a-sensual"]],
  ["romance", ["a-romantic"]], ["nostalgic", ["a-warm-nostalgic"]], ["nostalgia", ["a-warm-nostalgic"]], ["spacey", ["a-cosmic"]], ["spacy", ["a-cosmic"]],
  ["late night", ["a-nocturnal"]], ["midnight", ["a-nocturnal"]], ["hype", ["e-crowd-hype"]], ["bouncy", ["e-bounce"]],
  // Structure
  ["beat switch", ["ar-beat-switch"]], ["drop", ["ar-build-drop"]], ["breakdown", ["ar-mid-breakdown"]], ["outro", ["ar-filtered-outro"]],
  ["instrumental", ["f-instrumental-only"]],
];

/** Categories whose labels are not useful as free-text phrases. */
const SKIP_LABELS = new Set<CategoryId>(["tempo", "harmony"]);

function variants(text: string): string[] {
  const out = new Set<string>();
  const inner = [...text.matchAll(/\(([^)]+)\)/g)].map((m) => m[1]!);
  const base = text.replace(/\([^)]*\)/g, " ");
  for (const part of [...base.split(/\s+\/\s+|,\s+|;\s+/), ...inner]) {
    const n = normalise(part);
    if (n) out.add(n);
  }
  return [...out];
}

let DICTIONARY: Entry[] | null = null;

/** The phrase dictionary, longest phrase first. Built once, on first use. */
export function fallbackDictionary(): Entry[] {
  if (DICTIONARY) return DICTIONARY;
  const seen = new Map<string, Entry[]>();
  const add = (phrase: string, category: CategoryId, optionId: string) => {
    if (!phrase || STOP.has(phrase)) return;
    if (phrase.length < 4 && !/\d/.test(phrase)) return;
    const list = seen.get(phrase) ?? [];
    if (!list.some((e) => e.optionId === optionId)) list.push({ phrase, category, optionId });
    seen.set(phrase, list);
  };
  for (const c of CATEGORY_IDS) {
    for (const o of CATALOGUE[c]) {
      const texts = SKIP_LABELS.has(c) ? [o.short] : [o.label, o.short, o.clause];
      for (const t of texts) for (const v of variants(t)) if (v.split(" ").length <= 5) add(v, c, o.id);
    }
  }
  // Synonyms are curated: short ones (rap, pop, 808, dub…) are allowed on purpose.
  for (const [phrase, ids] of SYNONYMS) {
    const p = normalise(phrase);
    for (const id of ids) {
      const found = findCatalogueOption(id);
      if (!found) continue;
      const list = seen.get(p) ?? [];
      if (!list.some((e) => e.optionId === id)) list.push({ phrase: p, category: found.category, optionId: id });
      seen.set(p, list);
    }
  }
  DICTIONARY = [...seen.values()].flat().sort((a, b) => b.phrase.length - a.phrase.length || a.phrase.localeCompare(b.phrase));
  return DICTIONARY;
}

let GROUPS: Map<string, { re: RegExp; entries: Entry[] }> | null = null;
/** Dictionary entries grouped by phrase, each with its compiled matcher (built once). */
function phraseGroups(): Map<string, { re: RegExp; entries: Entry[] }> {
  if (GROUPS) return GROUPS;
  GROUPS = new Map();
  for (const e of fallbackDictionary()) {
    const g = GROUPS.get(e.phrase);
    if (g) g.entries.push(e);
    else GROUPS.set(e.phrase, { re: new RegExp(`(?<![\\p{L}\\p{N}])${esc(e.phrase).replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`, "gu"), entries: [e] });
  }
  return GROUPS;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NOTE = "inferred from the reference text, confirm or replace";

/** Map free reference text onto catalogue option ids across all departments. Recommendations only. */
export function inferTraits(text: string): TraitSet {
  const options: TraitSet["options"] = {};
  const notes: TraitSet["notes"] = {};
  let rest = ` ${normalise(text)} `;
  const push = (c: CategoryId, id: string, note: string) => {
    const meta = CATEGORIES[c];
    const max = meta.selection.kind === "single" ? 1 : meta.selection.max;
    const list = (options[c] ??= []);
    if (list.includes(id) || list.length >= max) return;
    list.push(id);
    notes[c] ??= note;
  };
  // Explicit tempo: "140 bpm", "92bpm".
  const bpm = rest.match(/(?<!\d)(\d{2,3})\s?bpm\b/);
  if (bpm) {
    const n = Number(bpm[1]);
    const band = BPM_BANDS.find(([lo, hi]) => n >= lo && n <= hi);
    if (band) push("tempo", band[2], `${n} BPM in the reference text, confirm or replace`);
  }
  for (const [phrase, { re, entries }] of phraseGroups()) {
    if (!rest.includes(phrase.split(" ")[0]!)) continue;
    re.lastIndex = 0;
    if (!re.test(rest)) continue;
    for (const e of entries) {
      if (e.category === "subgenre") {
        push("subgenre", e.optionId, NOTE);
        const main = findCatalogueOption(e.optionId)?.option.mains?.[0];
        if (main) push("genre", main, NOTE);
      } else {
        push(e.category, e.optionId, NOTE);
      }
    }
    // Consume the phrase so "future house" does not also count as "house".
    re.lastIndex = 0;
    rest = rest.replace(re, " | ");
  }
  return { options, notes };
}
