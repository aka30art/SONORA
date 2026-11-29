# Architecture overview

SONORA is a pnpm + Turborepo monorepo. All rule logic lives in framework-free TypeScript packages; the Next.js app is a thin shell over them.

```
apps/web                    Next.js 16 UI; server runtime: /api/* + JSON file store; static runtime (GitHub Pages): in-browser service + localStorage
packages/verifier           SUNO_PROMPT_CONFIG, verifyStylePrompt, name filter, settings guard, prompt-language QC
packages/blueprint          15 categories, field/session types, events, applyEvent reducer (rule guard), versions & diffs
packages/question-engine    curated catalogue, option validator, manual-option injection, planner, direct-instruction parser
packages/reference-analysis input parsing, starting-mode resolution, curated artist/song traits, blending
packages/prompt-compiler    blueprint → prompt compiler with priority trimming, settings, Quality Control, delivery A–E
packages/studio-engine      session state machine: commands, auto-advance, Producer Mode, refinement, variations
packages/ui                 brand tokens and Tailwind v4 theme
packages/config             shared tsconfig
```

## Flow
1. **NEW BEAT** — `parseInput` splits references from concept text; `resolveStartingMode` picks Blank Canvas or Reference-Led. Reference-Led sessions get `RecommendationProposed` events from `analyseReferences`.
2. **Ask** — `planNext` picks the next category; `buildQuestion` ranks catalogue options, validates the set (≥ 12, no near-duplicates) and injects “Other — manual input”. `QuestionAsked` goes through `applyEvent`, which re-checks every rule.
3. **Answer** — `SELECT` / `MANUAL` / direct instruction create a *pending* value. Only `CONFIRM` (`DecisionConfirmed`) locks.
4. **Deliver** — `SUNO_PROMPT` → `compileSunoPrompt` (locked fields only, trimmed by priority, verified) → `recommendSettings` → `qualityControl` → `buildDelivery` A–E → immutable `PromptVersion`.
5. **Iterate** — `PROMPT_REFINEMENT` unlocks only the fields a symptom affects; `PROMPT_VARIATIONS` builds 2–4 sibling versions varying chosen categories.

## Principles
- **Rules are code.** The reducer throws `RuleViolation` instead of applying an illegal event; the API returns 422.
- **Event-sourced.** The stored event log is the source of truth; state is `replay(events)`.
- **Deterministic.** No LLM is needed. An optional LLM gateway (later phase) may only *propose* option sets, which still pass the same validator.
- **No SUNO connection.** No calls to any third-party service.

## Runtimes
See [ADR 0002](./adr/0002-github-pages-static-build.md). `lib/service.ts` (`createService(repo)`) is shared: the API routes bind it to `JsonFileRepository` (`lib/server.ts`); the static build binds it to `BrowserRepository` in the browser (`lib/client.ts`). The UI only talks to `client` (`lib/client.ts`).
