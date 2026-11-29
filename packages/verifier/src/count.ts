import { SUNO_PROMPT_CONFIG, type SunoPromptConfig } from "./config";

/** NFC-normalise and trim. This is the exact text the user copies. */
export function normaliseStylePrompt(text: string): string {
  return text.normalize("NFC").trim();
}

/**
 * Count every letter, digit, space, punctuation mark and symbol.
 * Uses code points (Array.from) on the NFC-normalised, trimmed text.
 */
export function countCharacters(text: string): number {
  return Array.from(normaliseStylePrompt(text)).length;
}

export interface Verification {
  /** The exact normalised text the count was taken from. */
  text: string;
  count: number;
  limit: number;
  withinLimit: boolean;
  inTargetBand: boolean;
  targetBand: readonly [number, number];
  /** e.g. "Characters: 923 / 1,000" — rendered only from this object. */
  label: string;
  verifiedAt: string;
}

const fmt = new Intl.NumberFormat("en-GB");

export function formatCountLabel(count: number, limit: number = SUNO_PROMPT_CONFIG.maxStyleChars): string {
  return `Characters: ${fmt.format(count)} / ${fmt.format(limit)}`;
}

/** Deterministic verifier — never delegated to an LLM. */
export function verifyStylePrompt(
  text: string,
  config: Readonly<SunoPromptConfig> = SUNO_PROMPT_CONFIG,
  now: () => Date = () => new Date(),
): Verification {
  const normalised = normaliseStylePrompt(text);
  const count = Array.from(normalised).length;
  const [min, max] = config.targetBand;
  return {
    text: normalised,
    count,
    limit: config.maxStyleChars,
    withinLimit: count > 0 && count <= config.maxStyleChars,
    inTargetBand: count >= min && count <= max,
    targetBand: config.targetBand,
    label: formatCountLabel(count, config.maxStyleChars),
    verifiedAt: now().toISOString(),
  };
}

/**
 * Copy gate. The copy action is enabled only when the verification was taken
 * on exactly the text being shown and that text is within the limit.
 */
export function canCopy(displayedText: string, verification: Verification | null | undefined): boolean {
  if (!verification) return false;
  if (!verification.withinLimit) return false;
  const shown = normaliseStylePrompt(displayedText);
  if (shown !== verification.text) return false;
  return Array.from(shown).length === verification.count;
}
