# Question catalogue

The question engine draws from a curated catalogue (`packages/question-engine/src/catalogue.ts`). Phase 1 needs no LLM key. Each option has a stable id, a label, a one-line meaning, compiler clauses in three densities (rich, standard via `short`, compact), genre-family tags, declared conflicts and, where it genuinely helps, one track example (shown on the card, never in the prompt).

## Categories and option counts

| # | Category | Id | Selection | Curated options | Blueprint section |
|---|---|---|---|---|---|
| 01 | Genre & Musical Identity | `genre` | Multi (≤ 2) | 16 | Track Identity |
| 02 | Emotional Atmosphere | `atmosphere` | Multi (≤ 3) | 15 | Track Identity |
| 03 | Melodic Identity | `melodicIdentity` | Single | 15 | Melodic Foundation |
| 04 | Instrumentation | `instrumentation` | Multi (≤ 4) | 16 | Melodic Foundation |
| 05 | Drum Character | `drums` | Multi (≤ 3) | 15 | Rhythmic Foundation |
| 06 | Bass & Low-End | `bass` | Multi (≤ 2) | 14 | Low-End |
| 07 | Melodic Arrangement | `melodicArrangement` | Multi (≤ 2) | 14 | Melodic Foundation |
| 08 | Tempo & Rhythm | `tempo` | Single | 15 | Track Identity |
| 09 | Harmony & Musical Key | `harmony` | Single | 14 | Melodic Foundation |
| 10 | Production Aesthetic | `productionAesthetic` | Multi (≤ 2) | 14 | Production Aesthetic |
| 11 | Sound Design | `soundDesign` | Multi (≤ 3) | 14 | Sound Design |
| 12 | Arrangement & Structure | `arrangement` | Multi (≤ 3) | 14 | Arrangement |
| 13 | Energy & Dynamic Progression | `energy` | Single | 13 | Arrangement |
| 14 | Mixing Character | `mixing` | Multi (≤ 2) | 14 | Production Aesthetic |
| 15 | Final Creative Direction | `finalDirection` | Multi (≤ 2) | 13 | Final Direction |

Selection limits are defined in `packages/blueprint/src/categories.ts` (the table above reflects them; that file is the source of truth). Up to 16 options are shown per question, plus the server-injected **Other — manual input** as the last card.

## Option-set rules (enforced, not advisory)
- At least 12 meaningful options (`MIN_MEANINGFUL_OPTIONS`), checked by `validateOptionSet` and again by the reducer.
- Near-duplicates are rejected (normalised labels identical or token Jaccard ≥ 0.8).
- Options that imitate the manual option are stripped; the canonical manual option is appended once, last.
- Options that contradict a locked decision are removed (falling back to the full ranked set if fewer than 12 would remain).
- Options are ranked by genre-family fit and by any reference or producer recommendation for that category.

## Planner
`planNext` scores each open category: base impact × genre-family multiplier, with reference adjustments. Categories below 0.35 are skipped; Final Creative Direction is always last; the cap is 15. Manual Mode asks only crucial gaps (genre, tempo, instrumentation). Refinement-queued categories are asked first.

## Editing the catalogue
Add options in `catalogue.ts`; the test “has at least 12 meaningful, distinct options in every one of the 15 categories” and the name-in-clause test must pass. Track examples should come from tracks a producer has checked for the characteristic described.
