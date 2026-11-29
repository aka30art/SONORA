import { CATEGORIES, CATEGORY_IDS, type CategoryId, type FieldValue, type OptionRef } from "@sonora/blueprint";
import { CATALOGUE } from "./catalogue";
import type { CatalogueOption } from "./catalogue-types";
import { normaliseLabel } from "./validator";

/** Keyword lexicon: which category a fragment of a direct instruction belongs to. */
const LEXICON: [CategoryId, RegExp][] = [
  ["finalDirection", /\b(no vocals?|instrumental( only)?|without vocals|topline|loopable|dj[- ]ready|radio length)\b/i],
  ["tempo", /\b(\d{2,3}\s*bpm|bpm|tempo|half[- ]time|double[- ]time|swing|swung|6\/8|3\/4|4\/4)\b/i],
  ["harmony", /\b([A-G](#|b|♯|♭)?\s*(minor|major|min|maj)|key|chords?|progression|dorian|phrygian|lydian|mixolydian|aeolian|modal)\b/i],
  ["bass", /\b(808s?|sub[- ]?bass|sub|bassline|bass guitar|reese|low[- ]end)\b/i],
  ["drums", /\b(drums?|hi[- ]?hats?|hats|snares?|kicks?|claps?|percussion|groove|breakbeats?|rimshots?)\b/i],
  ["mixing", /\b(mix|stereo|mono|sidechain|compression|transients?|panning|balance)\b/i],
  ["productionAesthetic", /\b(saturation|tape|lo[- ]?fi texture|polished|gritty|crisp|warmth|analogue warmth|vintage)\b/i],
  ["soundDesign", /\b(vinyl|risers?|fx|effects?|textures?|field recordings?|reverb|delays?|granular|foley|ambience)\b/i],
  ["arrangement", /\b(intro|outro|breakdown|drop|hook|verse|bridge|structure|beat switch|bars?)\b/i],
  ["energy", /\b(energy|build[- ]?up|slow[- ]burn|crescendo|dynamics?)\b/i],
  ["melodicArrangement", /\b(counter[- ]?melody|call and response|harmonised|layered leads?|unison)\b/i],
  ["melodicIdentity", /\b(melody|motif|lead|hook melody|riff|sample|arpeggio)\b/i],
  ["instrumentation", /\b(piano|keys|rhodes|guitar|strings|violin|cello|synths?|pads?|bells?|flute|brass|horns?|organ|choir|harp|kalimba|sax(ophone)?|marimba)\b/i],
  ["atmosphere", /\b(dark|moody|melancholic|sad|euphoric|dreamy|nocturnal|menacing|aggressive|uplifting|nostalgic|tense|intimate|sensual|cold|hypnotic|playful|triumphant|haunting)\b/i],
  ["genre", /\b(trap|drill|boom[- ]?bap|hip[- ]?hop|lo[- ]?fi|r&b|rnb|pop|afro\w*|amapiano|house|techno|drum (and|&) bass|dnb|jungle|synthwave|cinematic|ambient|downtempo|experimental|glitch|rock|metal|punk|grunge|jazz|funk|disco|soul|gospel|country|folk|blues|reggae|reggaeton|dancehall|latin|baile|phonk|trance|garage|grime|k[- ]?pop|hyperpop|electronic|edm|dubstep)\b/i],
];

function matchOptions(category: CategoryId, fragment: string): CatalogueOption[] {
  if (category === "finalDirection" && /\b(no vocals?|instrumental( only)?|without vocals)\b/i.test(fragment)) {
    return CATALOGUE.finalDirection.filter((o) => o.id === "f-instrumental-only");
  }
  const tokens = new Set(normaliseLabel(fragment));
  const hits: { o: CatalogueOption; score: number }[] = [];
  for (const o of CATALOGUE[category]) {
    const label = normaliseLabel(o.label).filter((t) => t.length > 2 && !/^\d/.test(t));
    if (label.length === 0) continue;
    const matched = label.filter((t) => tokens.has(t)).length;
    if (matched === label.length || (label.length >= 3 && matched >= label.length - 1)) hits.push({ o, score: matched });
  }
  return hits.sort((a, b) => b.score - a.score).map((h) => h.o);
}

export interface DirectProposal {
  text: string;
  values: { category: CategoryId; value: FieldValue }[];
  unmapped: string[];
}

const ref = (o: CatalogueOption): OptionRef => ({ optionId: o.id, label: o.label, clause: o.clause, short: o.short });

/**
 * Rule 13: accept a clear instruction as an answer. The instruction is split
 * into fragments, each mapped to a category (and to a catalogue option where
 * one clearly matches). The result is only a proposal: the user confirms it.
 */
export function parseDirectInstruction(text: string, preferCategory?: CategoryId): DirectProposal {
  const fragments = text
    .split(/[.;\n]+|,(?![^()]*\))/)
    .flatMap((f) => f.split(/\s+(?:at|with|over)\s+/i))
    .map((f) => f.trim())
    .filter((f) => f.length > 1);
  const byCat = new Map<CategoryId, { selections: OptionRef[]; manual: string[] }>();
  const unmapped: string[] = [];
  for (const frag of fragments) {
    let category: CategoryId | undefined = LEXICON.find(([, re]) => re.test(frag))?.[0];
    if (!category && preferCategory) category = preferCategory;
    if (!category) { unmapped.push(frag); continue; }
    if (category === "genre") {
      // A sub-genre match also fills its main genre; otherwise try the main genres alone.
      const sub = matchOptions("subgenre", frag)[0];
      if (sub) {
        const subSlot = byCat.get("subgenre") ?? { selections: [], manual: [] };
        if (subSlot.selections.length < 2 && !subSlot.selections.some((x) => x.optionId === sub.id)) subSlot.selections.push(ref(sub));
        byCat.set("subgenre", subSlot);
        const main = CATALOGUE.genre.find((g) => g.id === sub.mains?.[0]);
        const mainSlot = byCat.get("genre") ?? { selections: [], manual: [] };
        if (main && mainSlot.selections.length < 2 && !mainSlot.selections.some((x) => x.optionId === main.id)) mainSlot.selections.push(ref(main));
        byCat.set("genre", mainSlot);
        continue;
      }
    }
    const slot = byCat.get(category) ?? { selections: [], manual: [] };
    const meta = CATEGORIES[category];
    const max = meta.selection.kind === "single" ? 1 : meta.selection.max;
    const opts = matchOptions(category, frag);
    const first = opts[0];
    if (first && slot.selections.length < max && !slot.selections.some((x) => x.optionId === first.id)) slot.selections.push(ref(first));
    else slot.manual.push(frag);
    byCat.set(category, slot);
  }
  const values = CATEGORY_IDS.filter((c) => byCat.has(c)).map((c) => {
    const slot = byCat.get(c)!;
    const value: FieldValue = { selections: slot.selections };
    if (slot.manual.length) value.manual = { text: slot.manual.join(", "), mode: "supplement" };
    return { category: c, value };
  });
  return { text, values, unmapped };
}
