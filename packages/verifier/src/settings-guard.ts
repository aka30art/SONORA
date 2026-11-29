/**
 * Settings must never be inserted into the Style of Music prompt text.
 * This removes any mention of SUNO advanced controls or percentages from
 * user-supplied text before it reaches the compiler, and detects leakage.
 */
const CONTROL_WORDS = /\b(weirdness|style\s+influence|audio\s+influence|variety|creative\s+sliders?|slider)\b/i;
const PERCENT = /\d+(?:[.,]\d+)?\s*(?:%|per\s?cent|percent)/i;

export function containsSettingsLanguage(text: string): boolean {
  return CONTROL_WORDS.test(text) || PERCENT.test(text);
}

export function stripSettingsLanguage(text: string): string {
  // Drop whole clauses (split on , ; . and newlines) that mention a control or a percentage.
  const parts = text.split(/([,;.\n])/);
  const kept: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const clause = parts[i] ?? "";
    const sep = parts[i + 1] ?? "";
    if (CONTROL_WORDS.test(clause) || PERCENT.test(clause)) continue;
    kept.push(clause + sep);
  }
  return kept
    .join("")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,;.]+/, "")
    .replace(/([,;])\s*([,;.])/g, "$2")
    .trim();
}
