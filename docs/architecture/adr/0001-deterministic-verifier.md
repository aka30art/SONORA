# ADR 0001 — Deterministic character verifier

**Status:** accepted · **Date:** 29 November 2026

## Context
The master prompt forbids presenting an unverified character count and requires every Style of Music prompt to be ≤ 1,000 characters. An LLM cannot be trusted to count.

## Decision
- One function, `verifyStylePrompt` in `@sonora/verifier`, counts `Array.from(text.normalize("NFC").trim()).length` (Unicode code points of the NFC-normalised, trimmed string).
- Limits live in a frozen config: `SUNO_PROMPT_CONFIG = { maxStyleChars: 1000, targetBand: [850, 950] }`.
- The count label (“Characters: N / 1,000”) is only ever produced from a verification of the exact displayed string.
- The compiler trims until verified; it throws rather than return an over-limit prompt.
- Copy is enabled only when `canCopy(displayed, verification)` — the same package runs in the browser and on the server, and the copy endpoint re-verifies.

## Consequences
- Counting differs from UTF-16 `.length` for astral characters (emoji); code points are the more conservative user-visible measure. Compiler output is ASCII-dominant.
- If SUNO changes its limit, one config value changes.
- Test: the illustrative plan prompt counts exactly 923.
