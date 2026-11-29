import { CATEGORIES, CATEGORY_IDS, type CategoryId, type SessionState } from "@sonora/blueprint";
import { findCatalogueOption, optionTags, selectedOptionIds, sessionFamilies } from "@sonora/question-engine";
import { promptLanguageQc, type LanguageIssue, type NameEntry, type QcSeverity } from "@sonora/verifier";
import type { CompiledPrompt } from "./compile";

export type QcDomain =
  | "rhythm" | "harmony" | "melody" | "low-end" | "instrumentation"
  | "sound-design" | "arrangement" | "production" | "prompt-language" | "settings";

export const QC_DOMAINS: readonly QcDomain[] = ["rhythm", "harmony", "melody", "low-end", "instrumentation", "sound-design", "arrangement", "production", "prompt-language", "settings"];

export interface QcIssue {
  domain: QcDomain;
  severity: QcSeverity;
  code: string;
  message: string;
  fix?: string;
  categories?: CategoryId[];
}

export interface QcReport {
  issues: QcIssue[];
  byDomain: Record<QcDomain, QcIssue[]>;
  errors: number;
  warnings: number;
  passed: boolean;
}

const DOMAIN_OF: Record<CategoryId, QcDomain> = {
  genre: "arrangement", subgenre: "arrangement", atmosphere: "sound-design", melodicIdentity: "melody", instrumentation: "instrumentation",
  drums: "rhythm", bass: "low-end", melodicArrangement: "melody", tempo: "rhythm", harmony: "harmony",
  productionAesthetic: "production", soundDesign: "sound-design", arrangement: "arrangement", energy: "arrangement",
  mixing: "production", finalDirection: "arrangement",
};

const lockedIds = (s: SessionState, c: CategoryId) => (s.fields[c].state === "locked" ? s.fields[c].value?.selections.map((x) => x.optionId) ?? [] : []);
const locked = (s: SessionState, c: CategoryId) => s.fields[c].state === "locked";

/** Coherence rules across the eight production domains, plus prompt language. */
export function qualityControl(s: SessionState, compiled?: CompiledPrompt | null, names: readonly NameEntry[] = []): QcReport {
  const issues: QcIssue[] = [];
  const ids = selectedOptionIds(s, false);
  const tags = optionTags(s, false);
  const fams = sessionFamilies(s);

  // 1. Declared conflicts between locked options (any domain).
  const seen = new Set<string>();
  for (const id of ids) {
    const hit = findCatalogueOption(id);
    for (const c of hit?.option.conflicts ?? []) {
      if (!ids.includes(c)) continue;
      const key = [id, c].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      const other = findCatalogueOption(c)!;
      issues.push({ domain: DOMAIN_OF[hit!.category], severity: "warning", code: "conflict", message: `“${hit!.option.label}” (${CATEGORIES[hit!.category].title}) contradicts “${other.option.label}” (${CATEGORIES[other.category].title}).`, fix: "Unlock one of them in Blueprint review and choose a compatible option.", categories: [hit!.category, other.category] });
    }
  }

  // 2. Rhythm: tempo and drums should suit the genre family.
  for (const c of ["tempo", "drums"] as const) {
    for (const id of lockedIds(s, c)) {
      const o = findCatalogueOption(id)!.option;
      if (fams.length && o.families?.length && !o.families.some((f) => fams.includes(f))) {
        issues.push({ domain: "rhythm", severity: "info", code: "genre-mismatch", message: `“${o.label}” is unusual for this genre identity. Intentional hybrids are fine.`, categories: [c] });
      }
    }
  }
  if (ids.includes("d-rolling-hats") && tags.has("slow")) issues.push({ domain: "rhythm", severity: "warning", code: "hat-rate", message: "Rolling 1/32 hats at a slow tempo will smear. Use a half-time trap tempo or a swung pocket.", categories: ["drums", "tempo"] });
  if (tags.has("halftime") && ids.includes("d-four-floor")) issues.push({ domain: "rhythm", severity: "warning", code: "feel", message: "Half-time feel against a four-on-the-floor kick pulls in two directions.", categories: ["drums", "tempo"] });

  // 3. Harmony vs atmosphere.
  const harmonyTags = new Set(lockedIds(s, "harmony").flatMap((id) => findCatalogueOption(id)?.option.tags ?? []));
  const atmosTags = new Set(lockedIds(s, "atmosphere").flatMap((id) => findCatalogueOption(id)?.option.tags ?? []));
  if (harmonyTags.has("dark") && atmosTags.has("bright") && !atmosTags.has("dark")) issues.push({ domain: "harmony", severity: "warning", code: "harmony-mood", message: "Dark harmony under a bright atmosphere. Choose a major or Dorian colour, or a darker atmosphere.", categories: ["harmony", "atmosphere"] });
  if (harmonyTags.has("bright") && atmosTags.has("dark") && !atmosTags.has("bright")) issues.push({ domain: "harmony", severity: "warning", code: "harmony-mood", message: "Bright harmony under a dark atmosphere. Consider Aeolian, Phrygian or harmonic minor.", categories: ["harmony", "atmosphere"] });

  // 4. Melody.
  if (!locked(s, "melodicIdentity") && !locked(s, "instrumentation")) issues.push({ domain: "melody", severity: "info", code: "no-lead", message: "No lead identity or palette locked; SUNO will choose one.", categories: ["melodicIdentity"] });

  // 5. Low-end.
  const bassTags = lockedIds(s, "bass").flatMap((id) => findCatalogueOption(id)?.option.tags ?? []);
  if (bassTags.includes("sub-lead") && bassTags.includes("bass-lead")) issues.push({ domain: "low-end", severity: "warning", code: "two-bass-leads", message: "Sub-bass and a melodic bass instrument are both leading. Let one carry the low end.", categories: ["bass"] });
  if (bassTags.includes("808") && fams.includes("ambient") && !fams.includes("trap")) issues.push({ domain: "low-end", severity: "info", code: "808-ambient", message: "An 808 in an ambient identity can dominate. Keep it restrained.", categories: ["bass"] });
  if (!locked(s, "bass") && fams.some((f) => ["trap", "drill", "dnb", "house", "afro"].includes(f))) issues.push({ domain: "low-end", severity: "info", code: "bass-missing", message: "This genre leans on its low end, but no bass decision is locked.", categories: ["bass"] });

  // 6. Instrumentation.
  const instCount = lockedIds(s, "instrumentation").length + (s.fields.instrumentation.value?.manual ? 1 : 0);
  if (instCount >= 4 && (ids.includes("ma-layered-leads") || ids.includes("ma-texture-swap"))) issues.push({ domain: "instrumentation", severity: "warning", code: "crowded", message: "Four or more instruments plus layered leads risks a crowded mid-range.", categories: ["instrumentation", "melodicArrangement"] });
  if (fams.includes("organic") && ids.some((id) => ["i-supersaw", "i-modular"].includes(id))) issues.push({ domain: "instrumentation", severity: "info", code: "electronic-in-organic", message: "Heavy electronic sources inside an organic identity. Keep them as background colour.", categories: ["instrumentation"] });

  // 7. Sound design.
  if (tags.has("lofi") && tags.has("crisp")) issues.push({ domain: "sound-design", severity: "warning", code: "lofi-vs-crisp", message: "Lo-fi texture and crisp modern clarity pull against each other.", categories: ["soundDesign", "productionAesthetic"] });

  // 8. Arrangement.
  if (!locked(s, "arrangement") && !locked(s, "energy")) issues.push({ domain: "arrangement", severity: "info", code: "no-structure", message: "No section contrast or energy arc locked; SUNO will decide the structure.", categories: ["arrangement"] });

  // 9. Production: composition vs mix separation.
  for (const c of ["productionAesthetic", "mixing"] as const) {
    const m = s.fields[c].state === "locked" ? s.fields[c].value?.manual?.text ?? "" : "";
    if (/\b(piano|guitar|strings|flute|melody|chords?)\b/i.test(m)) issues.push({ domain: "production", severity: "info", code: "composition-in-mix", message: "A composition detail sits in a mix field. Move it to instrumentation or melody.", categories: [c] });
  }
  if (!locked(s, "productionAesthetic") && !locked(s, "mixing")) issues.push({ domain: "production", severity: "info", code: "no-mix", message: "No production aesthetic or mix character locked.", categories: ["productionAesthetic"] });

  // Unconfirmed recommendations never reach the prompt.
  const open = CATEGORY_IDS.filter((c) => s.fields[c].state === "recommended");
  if (open.length) issues.push({ domain: "settings", severity: "info", code: "open-recommendations", message: `${open.length} recommendation${open.length > 1 ? "s are" : " is"} not accepted and will not be compiled: ${open.map((c) => CATEGORIES[c].title).join(", ")}.`, categories: open });
  const pending = CATEGORY_IDS.filter((c) => s.fields[c].state === "pending");
  if (pending.length) issues.push({ domain: "settings", severity: "warning", code: "pending", message: `Pending, not confirmed: ${pending.map((c) => CATEGORIES[c].title).join(", ")}. Confirm to include.`, categories: pending });
  if (!locked(s, "genre")) issues.push({ domain: "arrangement", severity: "warning", code: "no-genre", message: "Main Genre is not locked — the crucial detail for the prompt.", categories: ["genre"] });

  if (compiled) {
    const lang: LanguageIssue[] = promptLanguageQc(compiled.text, { names });
    for (const l of lang) issues.push({ domain: "prompt-language", severity: l.severity, code: l.code, message: l.message });
    if (compiled.namesRemoved.length) issues.push({ domain: "prompt-language", severity: "info", code: "names-filtered", message: `Reference names removed from manual text before compiling (${compiled.namesRemoved.length}).` });
  }

  const byDomain = Object.fromEntries(QC_DOMAINS.map((d) => [d, issues.filter((i) => i.domain === d)])) as Record<QcDomain, QcIssue[]>;
  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;
  return { issues, byDomain, errors, warnings, passed: errors === 0 };
}
