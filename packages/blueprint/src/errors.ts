export type RuleCode =
  | "one-question-at-a-time"
  | "max-15-questions"
  | "min-12-options"
  | "manual-option-last"
  | "near-duplicate-options"
  | "no-re-ask-locked"
  | "preserve-locked"
  | "lock-requires-confirm"
  | "selection-limit"
  | "unknown-option"
  | "no-open-question"
  | "invalid-command"
  | "not-within-limit"
  | "contradiction";

/** Thrown whenever an action would break a master-prompt rule. */
export class RuleViolation extends Error {
  constructor(public readonly code: RuleCode, message: string) {
    super(`[${code}] ${message}`);
    this.name = "RuleViolation";
  }
}
