import type { BlueprintField, CategoryId, SettingRecommendation } from "@sonora/blueprint";
import type { Locale } from "./types";
import { OPTION_COPY } from "./options";
import { OPTION_USE } from "./uses";
import { localiseLabel } from "./messages";
import { ui } from "./format";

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
function joinList(parts: string[], l: Locale): string {
  return (l === "cs" ? parts.map((x, i) => (i === 0 ? x : lowerItem(x))) : parts).join(", ");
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
  return m ? `${ui("start.card.blank.title", l)} · ${m[1]}` : name;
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
const lower = (s: string, l: Locale) => (l === "cs" && s ? lowerItem(s) : s);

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
  const genre = names(fields, "genre", 2, l) || (l === "cs" ? "Původní instrumentálka" : "Ein eigenständiges Instrumental");
  const tempo = names(fields, "tempo", 1, l);
  const key = names(fields, "harmony", 1, l);
  out.push(`${genre}${tempo ? ` · ${tempo}` : ""}${key ? ` · ${key}` : ""}.`);
  const lead = names(fields, "melodicIdentity", 1, l);
  const drums = names(fields, "drums", 2, l);
  const bass = names(fields, "bass", 1, l);
  const core = l === "cs"
    ? [lead && `hlavní melodie: ${lower(lead, l)}`, drums && `bicí: ${lower(drums, l)}`, bass && `basy: ${lower(bass, l)}`]
    : [lead && `Leitmelodie: ${lead}`, drums && `Drums: ${drums}`, bass && `Bass: ${bass}`];
  const coreParts = core.filter(Boolean) as string[];
  if (coreParts.length) out.push(`${l === "cs" ? "Základ" : "Kern"} – ${coreParts.join("; ")}.`);
  const atmos = names(fields, "atmosphere", 3, l);
  const prod = names(fields, "productionAesthetic", 1, l);
  const mood = l === "cs"
    ? [atmos && `nálada: ${lower(atmos, l)}`, prod && `zvuk: ${lower(prod, l)}`]
    : [atmos && `Stimmung: ${atmos}`, prod && `Klang: ${prod}`];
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
