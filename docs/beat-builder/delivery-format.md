# Delivery format

Produced by `buildDelivery` (`packages/prompt-compiler/src/delivery.ts`) and rendered by the Prompt Desk in this fixed order.

| Section | Content | Rules |
|---|---|---|
| **A. Production Identity** | 2–4 sentences built from the locked decisions | No settings, no names |
| **B. Locked Production Blueprint** | Track Identity, Rhythmic Foundation, Low-End, Melodic Foundation, Sound Design, Arrangement, Production Aesthetic, Final Direction | Confirmed decisions (cyan, lock) separated from recommendations; empty sections hidden |
| **C. Final SUNO Style of Music Prompt** | Standalone copy block; `Characters: N / 1,000` directly beneath | Locked fields only; ≤ 1,000 characters; target 850–950; copy enabled only when `withinLimit` and the displayed text is the verified text |
| **D. SUNO Advanced Settings** | `Weirdness: XX% — recommended.` · `Style Influence: XX% — recommended.` · `Variety: XX% — recommended, if available.` | One reason each; never inside C |
| **E. Producer's Final Notes** | Considerations, likely refinement areas, band notes, originality note | Never placed around C |

## Prompt construction
1. Render clause groups in priority order: identity → tempo → instrumentation → drums & bass → melody & harmony → atmosphere & sound design → arrangement → production → direction → instrumental-only.
2. Clean user text: strip settings language, filter names, cap manual text at 160 characters.
3. Verify with `verifyStylePrompt` (NFC, trimmed, `Array.from(...).length`).
4. While over 950, degrade the lowest-priority group one level (rich → standard → compact → dropped), recounting after each step. Identity and tempo never go below compact; the instrumental-only clause is never trimmed.
5. If still over 1,000, throw `not-within-limit` — nothing unverified is ever delivered.

## Example (illustrative plan prompt — 923 characters, verified in tests)
See `PLAN_PROMPT` in `packages/verifier/test/verifier.test.ts`.
