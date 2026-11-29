import type { BlueprintField, CategoryId, SettingRecommendation } from "@sonora/blueprint";
import type { Locale } from "./types";
import { OPTION_COPY } from "./options";
import { OPTION_USE } from "./uses";
import { localiseLabel } from "./messages";
import { ui } from "./format";
import type { UiKey } from "./ui";
import { DE_KEEP_C, DE_LOWER_C } from "./options-c";
import { findCatalogueOption } from "@sonora/question-engine";

/** Localised option label by id, falling back to the stored English label. */
export function optionLabel(id: string, fallback: string, l: Locale): string {
  return OPTION_COPY[id]?.label[l] ?? fallback;
}
/** Card body: a plain explanation plus one "when to choose it" sentence. */
export function optionSummary(id: string, fallback: string, l: Locale): string {
  const c = OPTION_COPY[id];
  if (!c) return fallback;
  const use = OPTION_USE[id]?.[l];
  return use ? `${c.summary[l]} ${use}` : c.summary[l];
}
export function optionDemonstrates(id: string, fallback: string, l: Locale): string {
  return OPTION_COPY[id]?.demonstrates?.[l] ?? fallback;
}

/** Czech writes list items after the first in lower case ("noční, melancholická"); acronyms such as FM or UK stay. */
const lowerItem = (x: string) => (/^\p{Lu}\p{Ll}/u.test(x) ? x[0]!.toLowerCase() + x.slice(1) : x);

/**
 * German keeps nouns, note names, genres and instrument names capitalised. Only a label whose first word is
 * an adjective, participle, article or similar is lowercased inside running text ("Nächtlich, melancholisch").
 * First words are matched exactly as written in the DE label (a trailing comma is ignored).
 */
export const DE_KEEP_CAPITALISED: ReadonlySet<string> = new Set([
  "Melodie", "Lo-Fi", "Rage", "UK", "Boom-Bap", "Alternative", "Afro-Fusion", "Amapiano", "Deep", "Drum", "Synthwave",
  "Cinematic", "Ambient", "Drums", "Klavier-Ostinato", "Vocal-Chop-Hook", "Streicherthema", "Rhodes-Akkordmelodie",
  "Arpeggio-Sequenz", "Marimba-/Pluck-Motiv", "Felt", "Nylongitarre", "Streicherensemble", "Rhodes-E-Piano",
  "Supersaw-Synths", "Bläsersektion", "Gospel-Orgel", "FM-Glocken", "Chor", "E-Gitarre", "Kalimba", "Modularsynth-Texturen",
  "Flöte", "Harfe", "Log", "Drill-Bounce", "Four-on-the-Floor", "Afro-Percussion", "Live-Schlagzeug", "Gated", "Rimshot-",
  "Glitch-Mikroschnitte", "Live-E-Bass", "Reese-Bass", "Log-Drum-Bass", "Kontrabass", "Plucky", "Wobble-/LFO-Bass",
  "Terzen-Harmonisierung", "Arpeggio", "Streicher-Swells", "Bass", "Instrumentwechsel", "Unisono-Riff", "c-Moll",
  "E-Phrygisch", "D-Dorisch", "a-Moll", "F-Dur", "G-Lydisch", "Zwei-Akkord-Vamp", "Orgelpunkt", "Gospel-Harmonien",
  "A-Mixolydisch", "f-Moll-Nonakkorde", "80er-Vintage-Glanz", "Club-Punch", "Rückwärts-Becken-Riser", "Tape-Stop-Übergänge",
  "Sub-Drops", "Filter-Sweeps", "Glitch-Stotterer", "Band-Leiern", "Ping-Pong-Delays", "Beat-Switch", "Build-up",
  "Strophe/Hook-Struktur", "Kaltstart", "Höhepunkt", "Terrassendynamik", "Sidechain-Pumpen", "Tiefenstaffelung",
  "Radiolänge", "Platz", "Kurzformat", "Frage", "Regen-", "Sonstiges",
  ...DE_KEEP_C,
]);
export const DE_LOWERCASE_FIRST: ReadonlySet<string> = new Set([
  "Dunkler", "Organischer", "Intim", "Analoger", "Filmische", "Filmischer", "Lange", "Warme", "Klare", "Tiefer",
  "Melodischer", "Experimentelle", "Nächtlich", "Melancholisch", "Bedrohlich", "Euphorisch", "Verträumt", "Triumphal",
  "Kühl", "Warm", "Spannungsgeladen", "Hypnotisch", "Sinnlich", "Aggressiv", "Verspielt", "Spirituell", "Verstimmtes",
  "Cleanes", "Luftige", "Gechopptes", "Langsame", "Rauchiges", "Synkopierte", "Analoge", "Rollende", "Knackiger",
  "Staubiger", "Sparsam", "Gechoppte", "Wuchtig", "Swingender", "Gleitende", "Kurze", "Cleaner", "Saturierter",
  "Minimaler", "Orchestrale", "Sanfte", "Gelayerte", "Eine", "Rhythmische", "Sich", "Jazzige", "Modale", "Chromatisch",
  "Dunkel", "Luftig", "Rau", "Poliert", "Dunstig", "Digital", "Gefilterte", "Granulare", "Gepitchte", "Organische",
  "Atmosphärisches", "Reduzierter", "Finale", "Gefiltertes", "Loop-basiert", "Melodische", "Ausgedehntes",
  "DJ-freundliches", "Langsamer", "Konstanter", "Explosiv", "Minimal", "Ein", "Zwei", "Groß", "Gleichmäßiger", "Von",
  "Unberechenbar", "Durchgehend", "Saubere", "Sub-betont", "Breite", "Fokussierter", "Schmal", "Laut", "Dynamisch",
  "Nur", "Den", "Straff", "Experimenteller", "Loopbar", "DJ-tauglich", "Sync-/medientauglich", "Menschliches", "Exakt",
  "Keine",
  ...DE_LOWER_C,
]);
const firstWord = (x: string) => (x.split(" ")[0] ?? "").replace(/,$/, "");
function lowerItemDe(x: string): string {
  const w = firstWord(x);
  if (DE_KEEP_CAPITALISED.has(w) || !DE_LOWERCASE_FIRST.has(w)) return x;
  // "DJ-freundliches" starts with an acronym and stays as written.
  return /^\p{Lu}\p{Ll}/u.test(x) ? x[0]!.toLowerCase() + x.slice(1) : x;
}
const lowerFor = (x: string, l: Locale) => (l === "cs" ? lowerItem(x) : l === "de" ? lowerItemDe(x) : x);

function joinList(parts: string[], l: Locale): string {
  return parts.map((x, i) => (i === 0 ? x : lowerFor(x, l))).join(", ");
}

/** Localised version of blueprint's describeField(): labels by option id, the user's own words untouched. */
export function fieldText(f: BlueprintField | undefined, l: Locale): string {
  if (!f || !f.value) return "—";
  const parts = f.value.manual?.mode === "override" ? [] : f.value.selections.map((s) => optionLabel(s.optionId, s.label, l));
  const labels = joinList(parts, l);
  const manual = f.value.manual ? (l === "en" ? `“${f.value.manual.text}”` : `„${f.value.manual.text}“`) : "";
  return [labels, manual].filter(Boolean).join(", ") || "—";
}

/** "Weirdness: 35 % – doporučeno." — control names stay as SUNO labels them. */
export function settingLabel(st: SettingRecommendation, l: Locale): string {
  if (l === "en") return st.label;
  return ui(st.status === "unconfirmed_control" ? "set.labelIfAvailable" : "set.label", l, { name: st.name, v: st.valuePercent });
}

/** Project names the app generated ("Blank Canvas · date", "Untitled beat") are localised; user names are not. */
export function projectName(name: string, l: Locale): string {
  if (l === "en") return name;
  if (name === "Untitled beat") return ui("project.untitled", l);
  const m = /^Blank Canvas · (.+)$/.exec(name);
  if (m) return `${ui("start.card.blank.title", l)} · ${m[1]}`;
  const r = /^Randomiser · (Perfect|Surprise|Chaos) · (.+)$/.exec(name);
  if (r) return `${ui("rnd.projectName", l)} · ${ui(`rnd.${r[1]!.toLowerCase()}` as UiKey, l)} · ${r[2]}`;
  return name;
}

const locked = (fields: Record<CategoryId, BlueprintField>, c: CategoryId) => fields[c]?.state === "locked" && !!fields[c]?.value;
function names(fields: Record<CategoryId, BlueprintField>, c: CategoryId, max: number, l: Locale): string {
  if (!locked(fields, c)) return "";
  const v = fields[c].value!;
  if (v.manual?.mode === "override") return v.manual.text;
  const parts = v.selections.slice(0, max).map((s) => optionLabel(s.optionId, s.label, l));
  if (!parts.length && v.manual) parts.push(v.manual.text);
  return joinList(parts, l);
}
/** Sub-genre names, plus any main genre the chosen sub-genres do not already imply (older snapshots lack the sub-genre). */
function genreNames(fields: Record<CategoryId, BlueprintField>, l: Locale): string {
  if (!fields.subgenre || !locked(fields, "subgenre")) return names(fields, "genre", 2, l);
  const sub = names(fields, "subgenre", 2, l);
  if (!locked(fields, "genre")) return sub;
  const implied = new Set(fields.subgenre.value!.selections.flatMap((x) => findCatalogueOption(x.optionId)?.option.mains ?? []));
  const v = fields.genre.value!;
  const extra = v.selections.filter((x) => !implied.has(x.optionId)).map((x) => optionLabel(x.optionId, x.label, l));
  if (v.manual?.text && v.manual.mode !== "override") extra.push(v.manual.text);
  return extra.length ? joinList([sub, ...extra], l) : sub;
}
/** A value after a colon in running text ("Stimmung: nächtlich, melancholisch"). */
const lower = (s: string, l: Locale) => (s ? lowerFor(s, l) : s);

/**
 * Section A (Production Identity) rebuilt for CS/DE from the version's blueprint snapshot.
 * English keeps the engine's own prose. The prompt (section C) is never touched.
 */
export function productionIdentity(
  fields: Record<CategoryId, BlueprintField>,
  opts: { references: number; instrumentalOnly: boolean },
  l: Locale,
): string[] | null {
  if (l === "en") return null;
  const out: string[] = [];
  const genre = genreNames(fields, l) || (l === "cs" ? "Původní instrumentálka" : "Ein eigenständiges Instrumental");
  const tempo = names(fields, "tempo", 1, l);
  const key = names(fields, "harmony", 1, l);
  out.push(`${genre}${tempo ? ` · ${tempo}` : ""}${key ? ` · ${key}` : ""}.`);
  const lead = names(fields, "melodicIdentity", 1, l);
  const drums = names(fields, "drums", 2, l);
  const bass = names(fields, "bass", 1, l);
  const core = l === "cs"
    ? [lead && `hlavní melodie: ${lower(lead, l)}`, drums && `bicí: ${lower(drums, l)}`, bass && `basy: ${lower(bass, l)}`]
    : [lead && `Leitmelodie: ${lower(lead, l)}`, drums && `Drums: ${lower(drums, l)}`, bass && `Bass: ${lower(bass, l)}`];
  const coreParts = core.filter(Boolean) as string[];
  if (coreParts.length) out.push(`${l === "cs" ? "Základ" : "Kern"} – ${coreParts.join("; ")}.`);
  const atmos = names(fields, "atmosphere", 3, l);
  const prod = names(fields, "productionAesthetic", 1, l);
  const mood = l === "cs"
    ? [atmos && `nálada: ${lower(atmos, l)}`, prod && `zvuk: ${lower(prod, l)}`]
    : [atmos && `Stimmung: ${lower(atmos, l)}`, prod && `Klang: ${lower(prod, l)}`];
  const moodParts = mood.filter(Boolean) as string[];
  if (moodParts.length) out.push(`${l === "cs" ? "Charakter" : "Charakter"} – ${moodParts.join("; ")}.`);
  if (opts.references) {
    out.push(l === "cs"
      ? `Podle reference: počet referencí převedených na přenositelné vlastnosti: ${opts.references}; v promptu nejsou žádná jména.`
      : `Referenzbasiert: ${opts.references} ${opts.references === 1 ? "Referenz" : "Referenzen"} in übertragbare Merkmale übersetzt; keine Namen im Prompt.`);
  } else if (opts.instrumentalOnly) {
    out.push(l === "cs" ? "Pouze instrumentální, jak jste si přáli." : "Rein instrumental, wie gewünscht.");
  }
  return out.slice(0, 4);
}

export { localiseLabel };
