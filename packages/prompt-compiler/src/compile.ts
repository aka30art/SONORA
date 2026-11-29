import { RuleViolation, type BlueprintField, type CategoryId, type SessionState } from "@sonora/blueprint";
import {
  SUNO_PROMPT_CONFIG, filterNames, stripSettingsLanguage, tidyPunctuation, verifyStylePrompt,
  type NameEntry, type SunoPromptConfig, type Verification,
} from "@sonora/verifier";
import { findCatalogueOption } from "@sonora/question-engine";

/** Trim priority, highest first. The instrumental flag is never trimmed when requested. */
export const CLAUSE_PRIORITY = [
  "identity", "tempo", "instrumentation", "drumsBass", "melodyHarmony",
  "atmosphereSoundDesign", "arrangement", "production", "direction", "instrumental",
] as const;
export type ClauseGroup = (typeof CLAUSE_PRIORITY)[number];

export const GROUP_CATEGORIES: Readonly<Record<ClauseGroup, readonly CategoryId[]>> = {
  identity: ["genre", "subgenre"],
  tempo: ["tempo"],
  instrumentation: ["instrumentation"],
  drumsBass: ["drums", "bass"],
  melodyHarmony: ["melodicIdentity", "melodicArrangement", "harmony"],
  atmosphereSoundDesign: ["atmosphere", "soundDesign"],
  arrangement: ["arrangement", "energy"],
  production: ["productionAesthetic", "mixing"],
  direction: ["finalDirection"],
  instrumental: ["finalDirection"],
};

/** 0 rich · 1 standard (short phrases) · 2 compact (first item only) · 3 dropped */
export type Level = 0 | 1 | 2 | 3;
const FLOOR: Record<ClauseGroup, Level> = {
  identity: 2, tempo: 2, instrumentation: 3, drumsBass: 3, melodyHarmony: 3,
  atmosphereSoundDesign: 3, arrangement: 3, production: 3, direction: 3, instrumental: 0,
};

export const INSTRUMENTAL_OPTION_ID = "f-instrumental-only";
export const INSTRUMENTAL_CLAUSE = "Instrumental only, no vocals.";
const MANUAL_MAX = 160;

export interface CompileOptions {
  config?: Readonly<SunoPromptConfig>;
  names?: readonly NameEntry[];
}

export interface CompiledPrompt {
  text: string;
  verification: Verification;
  levels: Record<ClauseGroup, Level>;
  trimLog: string[];
  includedCategories: CategoryId[];
  excludedRecommendations: CategoryId[];
  namesRemoved: string[];
  instrumentalOnly: boolean;
}

function clean(text: string, names: readonly NameEntry[], removed: Set<string>): string {
  let t = stripSettingsLanguage(text);
  const f = filterNames(t, names);
  f.removed.forEach((n) => removed.add(n));
  t = tidyPunctuation(f.text).replace(/[.]+$/, "");
  if (Array.from(t).length > MANUAL_MAX) t = Array.from(t).slice(0, MANUAL_MAX).join("").replace(/\s+\S*$/, "");
  return t;
}

function phrases(f: BlueprintField | undefined, level: Level, names: readonly NameEntry[], removed: Set<string>, skipIds: string[] = []): string[] {
  if (!f || f.state !== "locked" || !f.value || level === 3) return [];
  const v = f.value;
  const sel = v.selections.filter((s) => !skipIds.includes(s.optionId));
  const manual = v.manual ? clean(v.manual.text, names, removed) : "";
  let out: string[];
  if (v.manual?.mode === "override") out = manual ? [manual] : [];
  else {
    const picked = (level >= 2 ? sel.slice(0, 1) : sel).map((s) => clean(level === 0 ? s.clause : s.short || s.clause, names, removed)).filter(Boolean);
    out = manual && level < 2 ? [...picked, manual] : picked;
    if (!out.length && manual) out = [manual];
  }
  return out.filter(Boolean);
}

/** Main genre ids already implied by a locked sub-genre (e.g. dark melodic trap implies trap). */
export function impliedMains(s: SessionState): string[] {
  const f = s.fields.subgenre;
  if (!f || f.state !== "locked" || !f.value) return [];
  return [...new Set(f.value.selections.flatMap((x) => findCatalogueOption(x.optionId)?.option.mains ?? []))];
}

const cap = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s);
/** True when capitalising the first letter would create a (case-sensitive) name match that the original text does not have. */
const capMakesName = (s: string, names: readonly NameEntry[]) => names.length > 0 && filterNames(cap(s), names).removed.length > filterNames(s, names).removed.length;
const list = (xs: string[]) => xs.join(", ");

export function isInstrumentalRequested(s: SessionState): boolean {
  const f = s.fields.finalDirection;
  if (f.state !== "locked" || !f.value) return false;
  if (f.value.selections.some((x) => x.optionId === INSTRUMENTAL_OPTION_ID)) return true;
  return /\b(instrumental only|no vocals|without vocals)\b/i.test(f.value.manual?.text ?? "");
}

function render(s: SessionState, levels: Record<ClauseGroup, Level>, names: readonly NameEntry[], removed: Set<string>): string {
  const F = s.fields;
  const instrumental = isInstrumentalRequested(s);
  const sentences: string[] = [];

  // Identity: the sub-genre clauses, plus any main genre a chosen sub-genre does not already imply.
  const implied = impliedMains(s);
  const subs = phrases(F.subgenre, levels.identity, names, removed);
  const mains = phrases(F.genre, levels.identity, names, removed, implied);
  const genre = levels.identity >= 2 ? [...subs, ...mains].slice(0, 1) : [...subs, ...mains];
  const kind = instrumental ? "instrumental" : "beat";
  const genreText = genre.length > 1 ? `${genre.slice(0, -1).join(", ")} and ${genre[genre.length - 1]} hybrid` : (genre[0] ?? "");
  // Capitalising can turn a genre word into a case-sensitive name ("future house" → "Future house"),
  // which the name filter would then strip. Lead with "Original" instead so the genre survives intact.
  const identity = !genre.length
    ? `Original ${kind} composition`
    : capMakesName(genreText, names)
      ? `Original ${genreText} ${kind} composition`
      : `${cap(genreText)} ${kind}, original composition`;
  const tempo = phrases(F.tempo, levels.tempo, names, removed);
  sentences.push([identity, ...tempo].join(", "));

  const inst = phrases(F.instrumentation, levels.instrumentation, names, removed);
  if (inst.length) sentences.push(`Palette: ${list(inst)}`);

  const drums = phrases(F.drums, levels.drumsBass, names, removed);
  if (drums.length) sentences.push(`Drums: ${list(drums)}`);
  const bass = phrases(F.bass, levels.drumsBass, names, removed);
  if (bass.length) sentences.push(cap(list(bass)));

  const lead = phrases(F.melodicIdentity, levels.melodyHarmony, names, removed);
  const arr = phrases(F.melodicArrangement, levels.melodyHarmony, names, removed);
  const harm = phrases(F.harmony, levels.melodyHarmony, names, removed);
  const melodic = [...lead, ...arr];
  if (melodic.length || harm.length) {
    const left = melodic.length ? `${lead.length ? "Lead" : "Melody"}: ${list(melodic)}` : "";
    sentences.push(left && harm.length ? `${left}; ${list(harm)}` : left || `Harmony: ${list(harm)}`);
  }

  const atmos = phrases(F.atmosphere, levels.atmosphereSoundDesign, names, removed);
  const sd = phrases(F.soundDesign, levels.atmosphereSoundDesign, names, removed);
  if (atmos.length || sd.length) {
    const a = atmos.length ? `${cap(atmos.join(", "))} atmosphere` : "";
    sentences.push(a && sd.length ? `${a}: ${list(sd)}` : a || `Sound design: ${list(sd)}`);
  }

  const structure = [...phrases(F.arrangement, levels.arrangement, names, removed), ...phrases(F.energy, levels.arrangement, names, removed)];
  if (structure.length) sentences.push(`Arrangement: ${list(structure)}`);

  const mix = [...phrases(F.productionAesthetic, levels.production, names, removed), ...phrases(F.mixing, levels.production, names, removed)];
  if (mix.length) sentences.push(`Mix: ${list(mix)}`);

  const direction = phrases(F.finalDirection, levels.direction, names, removed, [INSTRUMENTAL_OPTION_ID])
    .filter((p) => !/\b(instrumental only|no vocals|without vocals)\b/i.test(p));
  if (direction.length) sentences.push(capMakesName(list(direction), names) ? `Also ${list(direction)}` : cap(list(direction)));

  let text = sentences.map((x) => x.replace(/[.\s]+$/, "")).filter(Boolean).join(". ") + ".";
  if (instrumental) text += ` ${INSTRUMENTAL_CLAUSE}`;
  // Defence in depth: one more name pass over the assembled text.
  const final = filterNames(text, names);
  final.removed.forEach((n) => removed.add(n));
  return final.text;
}

/**
 * Deterministic compiler: locked fields only (accepted recommendations are
 * locked), priority-ordered, trimmed by priority until verified. Pure.
 */
export function compileSunoPrompt(s: SessionState, opts: CompileOptions = {}): CompiledPrompt {
  const config = opts.config ?? SUNO_PROMPT_CONFIG;
  const names = opts.names ?? [];
  const levels = Object.fromEntries(CLAUSE_PRIORITY.map((g) => [g, 0])) as Record<ClauseGroup, Level>;
  const trimLog: string[] = [];
  const removed = new Set<string>();
  const targetMax = config.targetBand[1];
  let text = render(s, levels, names, removed);
  let v = verifyStylePrompt(text, config);

  // Pass 1: rich → standard, pass 2: standard → compact, pass 3: drop — lowest priority first.
  outer: for (const step of [1, 2, 3] as Level[]) {
    for (const g of [...CLAUSE_PRIORITY].reverse()) {
      if (v.count <= targetMax) break outer;
      if (FLOOR[g] < step || levels[g] >= step) continue;
      const hasContent = GROUP_CATEGORIES[g].some((c) => s.fields[c].state === "locked");
      if (!hasContent) continue;
      levels[g] = step;
      text = render(s, levels, names, removed);
      const next = verifyStylePrompt(text, config);
      trimLog.push(`${g}: ${["rich", "standard", "compact", "dropped"][step]} (${v.count} → ${next.count})`);
      v = next;
    }
  }
  if (!v.withinLimit) {
    throw new RuleViolation("not-within-limit", `${v.label}: the compiled prompt could not be brought within the limit.`);
  }
  const included = (Object.keys(s.fields) as CategoryId[]).filter((c) => s.fields[c].state === "locked");
  const excluded = (Object.keys(s.fields) as CategoryId[]).filter((c) => s.fields[c].state === "recommended");
  return { text: v.text, verification: v, levels, trimLog, includedCategories: included, excludedRecommendations: excluded, namesRemoved: [...removed], instrumentalOnly: isInstrumentalRequested(s) };
}
