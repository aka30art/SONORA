import { containsSettingsLanguage } from "./settings-guard";
import { findNames, type NameEntry } from "./names";
import { verifyStylePrompt } from "./count";
import { SUNO_PROMPT_CONFIG, type SunoPromptConfig } from "./config";

export type QcSeverity = "error" | "warning" | "info";

export interface LanguageIssue {
  domain: "prompt-language";
  code: "vague-adjective" | "redundancy" | "artist-or-song-name" | "settings-in-prompt" | "over-limit" | "below-target-band" | "empty";
  severity: QcSeverity;
  message: string;
  evidence?: string;
}

/** Adjectives that say nothing musical on their own. */
export const VAGUE_ADJECTIVES = [
  "amazing", "awesome", "epic", "cool", "nice", "good", "great", "beautiful", "incredible",
  "insane", "crazy", "dope", "fire", "sick", "vibey", "catchy", "unique", "perfect",
  "best", "banging", "legendary", "iconic", "fresh", "next-level", "mind-blowing", "stunning",
] as const;

const STOP = new Set([
  "the", "and", "with", "a", "an", "of", "in", "on", "to", "for", "at", "by", "no", "each", "into",
  "over", "under", "from", "then", "that", "this", "is", "are", "as", "its", "it", "or",
]);

export interface LanguageQcOptions {
  names?: readonly NameEntry[];
  config?: Readonly<SunoPromptConfig>;
}

export function promptLanguageQc(text: string, opts: LanguageQcOptions = {}): LanguageIssue[] {
  const issues: LanguageIssue[] = [];
  const v = verifyStylePrompt(text, opts.config ?? SUNO_PROMPT_CONFIG);
  if (v.count === 0) {
    issues.push({ domain: "prompt-language", code: "empty", severity: "error", message: "Prompt is empty." });
    return issues;
  }
  if (!v.withinLimit) {
    issues.push({ domain: "prompt-language", code: "over-limit", severity: "error", message: `${v.label} — over the limit. Trim before delivery.` });
  } else if (!v.inTargetBand) {
    issues.push({
      domain: "prompt-language",
      code: "below-target-band",
      severity: "info",
      message: `${v.label} — outside the ${v.targetBand[0]}–${v.targetBand[1]} target band. Valid, but ${v.count < v.targetBand[0] ? "more locked detail would help" : "close to the ceiling"}.`,
    });
  }
  const lower = v.text.toLowerCase();
  for (const adj of VAGUE_ADJECTIVES) {
    const re = new RegExp(`(?<![\\p{L}-])${adj}(?![\\p{L}-])`, "iu");
    if (re.test(lower)) {
      issues.push({ domain: "prompt-language", code: "vague-adjective", severity: "warning", message: `“${adj}” carries no musical detail. Replace it with a sound, technique or placement.`, evidence: adj });
    }
  }
  // Redundancy: the same content word three or more times, or a repeated clause.
  const words = lower.match(/[\p{L}][\p{L}'-]+/gu) ?? [];
  const freq = new Map<string, number>();
  for (const w of words) {
    if (w.length < 4 || STOP.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  for (const [w, n] of freq) {
    if (n >= 3) issues.push({ domain: "prompt-language", code: "redundancy", severity: "warning", message: `“${w}” appears ${n} times. Consolidate.`, evidence: w });
  }
  const clauses = v.text.split(/[.;,]/).map((c) => c.trim().toLowerCase()).filter((c) => c.length > 8);
  const seen = new Set<string>();
  for (const c of clauses) {
    if (seen.has(c)) issues.push({ domain: "prompt-language", code: "redundancy", severity: "warning", message: `Repeated clause: “${c}”.`, evidence: c });
    seen.add(c);
  }
  if (opts.names?.length) {
    for (const name of findNames(v.text, opts.names)) {
      issues.push({ domain: "prompt-language", code: "artist-or-song-name", severity: "error", message: `Reference name “${name}” found in the prompt. Names are references only.`, evidence: name });
    }
  }
  if (containsSettingsLanguage(v.text)) {
    issues.push({ domain: "prompt-language", code: "settings-in-prompt", severity: "error", message: "Advanced settings or percentages found in the prompt text. Settings belong in section D only." });
  }
  return issues;
}
