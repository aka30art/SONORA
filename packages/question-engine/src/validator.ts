import { MANUAL_OPTION_ID, MANUAL_OPTION_LABEL, MIN_MEANINGFUL_OPTIONS, RuleViolation, type QuestionOption } from "@sonora/blueprint";

const GENERIC = new Set(["and", "the", "a", "an", "with", "of", "in", "on", "style", "sound", "vibe", "type", "feel", "very", "more", "less", "kind"]);

export function normaliseLabel(label: string): string[] {
  return label
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9/ ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t && !GENERIC.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") ? t.slice(0, -1) : t))
    .sort();
}

function jaccard(a: string[], b: string[]): number {
  const A = new Set(a), B = new Set(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  const union = new Set([...A, ...B]).size;
  return union === 0 ? 1 : inter / union;
}

export function areNearDuplicates(a: QuestionOption, b: QuestionOption): boolean {
  const ta = normaliseLabel(a.label), tb = normaliseLabel(b.label);
  if (ta.join(" ") === tb.join(" ")) return true;
  if (Math.min(ta.length, tb.length) >= 2 && jaccard(ta, tb) >= 0.8) return true;
  if (a.clause && b.clause && a.clause.trim().toLowerCase() === b.clause.trim().toLowerCase()) return true;
  return false;
}

export interface OptionSetReport {
  valid: boolean;
  meaningfulCount: number;
  errors: string[];
  duplicates: [string, string][];
}

/** Validate a generated option set BEFORE the manual option is injected. */
export function validateOptionSet(options: readonly QuestionOption[]): OptionSetReport {
  const errors: string[] = [];
  const duplicates: [string, string][] = [];
  const meaningful = options.filter((o) => o.kind === "option");
  for (const o of meaningful) {
    if (!o.label.trim() || !o.meaning.trim()) errors.push(`Option ${o.id} lacks a label or musical meaning.`);
    if (/^other\b/i.test(o.label) || o.id === MANUAL_OPTION_ID) errors.push(`Option ${o.id} imitates the manual-input option.`);
  }
  const ids = new Set<string>();
  for (const o of meaningful) {
    if (ids.has(o.id)) errors.push(`Duplicate option id ${o.id}.`);
    ids.add(o.id);
  }
  for (let i = 0; i < meaningful.length; i++) {
    for (let j = i + 1; j < meaningful.length; j++) {
      if (areNearDuplicates(meaningful[i]!, meaningful[j]!)) duplicates.push([meaningful[i]!.label, meaningful[j]!.label]);
    }
  }
  if (duplicates.length) errors.push(`Near-duplicate options: ${duplicates.map((d) => d.join(" ≈ ")).join("; ")}.`);
  if (meaningful.length < MIN_MEANINGFUL_OPTIONS) errors.push(`Only ${meaningful.length} meaningful options; at least ${MIN_MEANINGFUL_OPTIONS} required.`);
  return { valid: errors.length === 0, meaningfulCount: meaningful.length, errors, duplicates };
}

export function assertValidOptionSet(options: readonly QuestionOption[]): void {
  const r = validateOptionSet(options);
  if (!r.valid) {
    const code = r.duplicates.length ? "near-duplicate-options" : "min-12-options";
    throw new RuleViolation(code, r.errors.join(" "));
  }
}

export const MANUAL_OPTION: Readonly<QuestionOption> = Object.freeze({
  id: MANUAL_OPTION_ID,
  kind: "manual",
  label: MANUAL_OPTION_LABEL,
  meaning: "Type your own direction. It can replace or add to the options above.",
  clause: "",
});

/**
 * Server-side injection: strips anything that claims to be the manual option
 * and appends the canonical one as the final option. It cannot be removed.
 */
export function withManualOption(options: readonly QuestionOption[]): QuestionOption[] {
  const cleaned = options.filter((o) => o.kind !== "manual" && o.id !== MANUAL_OPTION_ID && !/^other\s*[—-]/i.test(o.label));
  return [...cleaned, { ...MANUAL_OPTION }];
}
