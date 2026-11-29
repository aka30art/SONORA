/**
 * SUNO Style of Music prompt limits. Held in configuration so they can be
 * re-checked against Suno's help centre at each release (see docs/suno/).
 * The 1,000-character ceiling is a master-prompt rule and is enforced regardless.
 */
export interface SunoPromptConfig {
  /** Hard ceiling for the Style of Music prompt. */
  maxStyleChars: number;
  /** Preferred safety band [min, max]. */
  targetBand: readonly [number, number];
}

export const SUNO_PROMPT_CONFIG: Readonly<SunoPromptConfig> = Object.freeze({
  maxStyleChars: 1000,
  targetBand: Object.freeze([850, 950] as const),
});
