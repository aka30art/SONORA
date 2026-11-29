# Rules traceability

Every master-prompt requirement ([master-prompt-requirements.md](./master-prompt-requirements.md)) mapped to the UX behaviour, the code that enforces it, and the test that proves it. Status: **Done** = enforced in code and tested · **Partial** = enforced with a stated limitation · **Human** = needs editorial or user testing.

Paths are abbreviated:

| Short | Path |
|---|---|
| `reducer` | `packages/blueprint/src/reducer.ts` (`applyEvent`) — the event reducer every change passes through |
| `catalogue` / `validator` / `generator` / `planner` / `direct` | `packages/question-engine/src/*.ts` |
| `analysis` / `traits` | `packages/reference-analysis/src/*.ts` |
| `compile` / `settings` / `qc` / `delivery` | `packages/prompt-compiler/src/*.ts` |
| `count` / `names` / `settings-guard` / `language-qc` | `packages/verifier/src/*.ts` |
| `engine` / `refinement` | `packages/studio-engine/src/*.ts` |
| `Studio` | `apps/web/components/Studio.tsx` |
| T-V, T-BP, T-QE, T-RA, T-SE, T-WEB | tests in `packages/verifier/test`, `packages/blueprint/test`, `packages/question-engine/test`, `packages/reference-analysis/test`, `packages/studio-engine/test/session.test.ts`, `apps/web/test` |
| E2E, E2E-UI | `scripts/e2e-session.mjs` (HTTP), `tests/e2e/ui-session.mjs` (browser) |

## 01 — Identity and mission
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-01.1 | Expertise shows up as option meanings, track examples, QC findings and settings reasons — no chatbot persona | `catalogue` (curated by category and genre family), `qc`, `settings` | T-QE “catalogue”, T-SE “QUALITY CONTROL flags musical conflicts” | Partial — Phase 1 expertise is a curated catalogue and rule set, not an LLM; quality depends on editorial review of the catalogue |
| MP-01.2 | Every session ends in one original instrumental prompt | `compile` writes “original composition” into the identity clause | T-SE “delivers A–E…” | Done |

## 02 — Starting modes
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-02.1 | Start blank → blueprint empty, Q1 is the broad genre question | `planner.planNext` (genre first when nothing known, others ×0.1); `engine` NEW_BEAT seeds nothing | T-QE “Blank Canvas opens with the broad genre question”, T-SE “assumes nothing, opens with genre…”, E2E | Done |
| MP-02.2 | Start screen resolves mode live (mode badge); user may force a mode before Q1 | `analysis.resolveStartingMode` / `parseInput`; `engine` NEW_BEAT | T-RA “resolves Reference-Led…”, E2E-UI mode preview | Done |
| MP-02.3 | Reference sessions open on the analysis panel, not a blank question | `engine` NEW_BEAT does not auto-ask in Reference-Led | T-SE “starts from the reference…”, E2E | Done |
| MP-02.4 | Genre is never the first question in Reference-Led | `planner` genre score ×0.3 in Reference-Led | T-SE “…never asks genre first…”, E2E | Done |
| MP-02.5 | The reference is never asked for again; reference chips pinned in the sidebar | No question asks for references; `REFERENCE_MODE` only adds | T-SE Reference-Led tests | Done |
| MP-02.6 | Song-level trait cards are labelled “Song-level traits” | `analysis.mergeTraits(song, artist)`; blend order song → artist → unknown | T-RA “prioritises the song's traits over the artist's” (FE!N → rage trap), T-SE (MY EYES → beat switch) | Done |
| MP-02.7 | Artist-only reference labelled “Artist identity” | `analysis` artist branch | T-RA “uses the artist's broader identity…” | Done |
| MP-02.8 | Several references blend into one direction; each trait records its source | `analysis.analyseReferences` per-category blend with provenance | T-RA “blends multiple references…” | Done |
| MP-02.9 | Trait cards cover the analysis dimensions | `traits` (curated per category) + generic title/genre mapper for unknown names | T-RA “maps unknown names generically…” | Partial — curated catalogue of 19 artists and 13 songs; unknown names get a keyword-based mapper only (optional LLM gateway is a later phase) |
| MP-02.10 | Initial direction shown as recommendations; “Keep traits and continue” then refining questions (reference wording) | `RecommendationProposed` events; `CATEGORIES[].referenceQuestion`; planner skips kept traits | T-SE Reference-Led tests | Done |
| MP-02.11 | Originality note on delivery and on the analysis panel | Name filter on every clause and on the assembled prompt (`compile`, `names.filterNames`); catalogue clauses describe traits only; no lyric or melody fields exist | T-V “name filter…”, T-SE “keeps names out of the prompt”, E2E | Done |

## 03 — Questionnaire
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-03.1 | Single question card; next appears only after Confirm/Skip | `reducer` QuestionAsked throws `one-question-at-a-time` while one is open; `planner` returns `question-open` | T-BP “allows only one open question at a time”, T-QE “never plans a second question…”, T-SE “exposes exactly one open question…” | Done |
| MP-03.2 | 12–16 option cards with meanings | `validator.validateOptionSet` (≥ 12 meaningful, near-duplicate detection, no manual impostors) called by `generator.generateOptions`; `reducer` re-checks ≥ 12 | T-QE “rejects sets with fewer than 12…”, “rejects near-duplicates”, “has at least 12 … in every one of the 15 categories”; T-SE “rules hold across every genre family” | Done |
| MP-03.3 | Fixed last card “Other — manual input” with text field | `validator.withManualOption` (server-side, strips impostors, appends canonical option); `reducer` rejects a question whose last option is not the manual option | T-QE “manual option injection” (3 tests), T-SE, E2E, E2E-UI | Done |
| MP-03.4 | Counter “n / 20” (the master prompt said 15; raised to 20 at the owner’s request, Nov 2026) | `reducer` throws `max-questions` on question 21; `planner` stops at the cap; refinement after the cap offers recommendations instead of questions | T-BP “cannot create question 21”, T-QE “stops at the cap”, T-SE full sessions | Done |
| MP-03.5 | Blueprint review can open at any time; planner may stop early | `planner` impact scores × family multipliers; below `MATERIAL_THRESHOLD` (0.35) a category is skipped | T-QE “skips … categories below the material threshold” (ambient → bass skipped) | Done |
| MP-03.6 | Answered categories never come back | `planner` skips locked, pending, skipped and already-asked categories; `reducer` refuses to ask a locked category | T-SE `walk()` asserts no category is asked twice; T-BP overwrite paths | Done |
| MP-03.7 | Recommendations outlined graphite; pending outlined bone; only locked is cyan | Only `DecisionConfirmed` sets `state = "locked"`; compiler reads locked fields only | T-BP “never locks on selection…”, T-SE “selection alone never locks…” | Done |
| MP-03.8 | After Confirm the sidebar updates and the next card appears | `engine` CONFIRM → `DecisionConfirmed` → `advance()` | T-SE, E2E | Done |
| MP-03.9 | Pending → Confirm → Locked (Enter confirms) | `reducer` `DecisionConfirmed` requires a pending value or recommendation (`lock-requires-confirm`) | T-BP “refuses to confirm with nothing pending” | Done |
| MP-03.10 | Lock icon; Unlock is an explicit action | `reducer` `assertNotLocked` on every write path; `REFERENCE_MODE` and producer proposals skip locked fields | T-BP “preserves locked decisions against every overwrite path”, T-SE “REFERENCE MODE mid-session refines without touching locks” | Done |
| MP-03.11 | Badge “Single” / “Multi · up to k” | `CATEGORIES[].selection`; `reducer` throws `selection-limit` | T-BP “enforces single/multi selection limits” | Done |
| MP-03.12 | Manual field: “Add to selections” or “Replace selections” | `ManualValue.mode` supplement/override; `compile.phrases` honours it | T-BP manual supplement test; T-SE settings test uses manual supplement | Done |
| MP-03.13 | Free-text instruction bar under every question; mapping card to confirm | `direct.parseDirectInstruction` → `DirectMappingProposed` (pending) → `CONFIRM_MAPPING` | T-QE “maps a clear instruction…”, T-SE “direct instructions are mapped, then locked only when…” | Done |
| MP-03.14 | SUNO PROMPT with no genre asks one focused genre question first | `engine` SUNO_PROMPT blocking-field check; Manual Mode asks only crucial gaps (`planner.CRUCIAL`) | T-SE “Manual Mode asks only gap questions” | Done |
| MP-03.15 | Every recommendation has Accept / Reject; nothing locks without the user | Producer and reference values are `RecommendationProposed`; `ACCEPT_RECOMMENDATIONS` emits `DecisionConfirmed` | T-SE “Producer Mode proposes but never locks” | Done |

## 04 — Categories
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-04.1 | Category label “NN · Title” on each card | `blueprint/categories.ts` `CATEGORY_IDS`, `CATEGORIES` | T-QE catalogue covers exactly the 15 ids | Done |
| MP-04.2 | Order adapts to genre and mode | `planner` impact × family multipliers, reference adjustments; `generator` ranks options by family and recommendation | T-QE planner tests, T-SE genre-family sweep | Done |

## 05 — Example intelligence
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-05.1 / 05.2 | Optional “e.g. Track — what it demonstrates” line on some cards | `CatalogueOption.example` (only where it illustrates that option) | T-QE “never puts an artist or song name in a compiled clause” | Partial — examples are limited to the illustrative tracks in the master prompt; extending them needs editorial review |
| MP-05.3 | Trait cards translate references into musical language | Traits are option ids with musical clauses; names filtered from prompt | T-SE / E2E name checks | Done |

## 06 — Production intelligence
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-06.1 | QUALITY CONTROL panel with one block per domain | `qc.qualityControl` across rhythm, harmony, melody, low-end, instrumentation, sound design, arrangement, production (+ prompt language, settings) | T-SE “BEAT BLUEPRINT … QUALITY CONTROL covers all domains”, “QUALITY CONTROL flags musical conflicts” | Done |
| MP-06.2 | Contradictory picks in one question are refused with a reason; options that contradict locks are not offered | `engine` SELECT → `conflictsWithin` (`contradiction`); `generator.conflictingIds` removes options contradicting locks; QC lists cross-field conflicts with a fix | T-SE “refuses contradictory selections within one question” | Done — QC suggests, the user decides (rule 15) |
| MP-06.3 | QC flags composition detail typed into mix fields | `qc` `composition-in-mix`; prompt groups keep composition and mix sentences separate | — (rule exercised via QC) | Partial — keyword heuristic |
| MP-06.4 | QC flags vague adjectives | `language-qc.VAGUE_ADJECTIVES`; catalogue clauses avoid them | T-V “flags vague adjectives…” | Done |

## 07 — Settings
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-07.1 | Section D on every delivery | `settings.recommendSettings` called by `delivery.buildDelivery` | T-SE “delivers A–E…” | Done |
| MP-07.2 | One reason per setting; labelled “Recommendation” | `SettingRecommendation.reason` / `status` | T-SE | Done |
| MP-07.3 | Values move with experimental / conventional choices and number of locks | `settings` (tags, lock count, final-direction picks) | T-SE (values and reasons present) | Done |
| MP-07.4 | Settings never appear in the prompt, even if typed | `settings-guard.stripSettingsLanguage` on all user text before compiling; `language-qc` flags leakage as an error | T-V “settings guard”, T-SE “never inserts settings into the prompt…”, E2E | Done |
| MP-07.5 | Variety shown as “recommended, if available” with an “Unconfirmed control” badge | `status: "unconfirmed_control"`; docs/suno/assumptions.md | T-SE | Done |

## 08 — Blueprint
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-08.1 | Blueprint sidebar and review with the seven blocks (+ Final Direction) | `delivery.blueprintView` | T-SE, E2E-UI | Done |
| MP-08.2 | Confirmed (cyan, lock) vs recommendation (accepted / open) split; empty fields hidden | `BlueprintSectionView.confirmed / recommended`; provenance-derived source line | T-SE “BEAT BLUEPRINT splits confirmed from recommended” | Done |

## 09 — 1,000-character limit
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-09.1 | Count shown beneath the prompt; copy disabled over the limit | `count.verifyStylePrompt`: `Array.from(text.normalize("NFC").trim()).length`; `SUNO_PROMPT_CONFIG.maxStyleChars = 1000` | T-V “counts the illustrative plan prompt at exactly 923…”, “rejects anything over 1,000”, “counts code points…” | Done |
| MP-09.2 | “in 850–950 band” badge | `SUNO_PROMPT_CONFIG.targetBand`; compiler trims to ≤ 950 | T-SE / E2E / E2E-UI (blank session 876) | Done |
| MP-09.3 | — | `compile.compileSunoPrompt`: render → verify → degrade lowest-priority groups (rich → standard → compact → dropped) → re-verify; throws `not-within-limit` rather than deliver | T-SE “trims by priority…” | Done |
| MP-09.4 | Label rendered only from a verification of the exact displayed text; client re-verifies with the same package | `delivery` C from `compiled.verification`; `canCopy` compares normalised text and count; `/api/versions/:id/copy` re-verifies server-side | T-V “copy gate”, T-SE | Done |
| MP-09.5 | — | `compile.CLAUSE_PRIORITY`; `FLOOR.instrumental = 0` (never trimmed); identity floor compact | T-SE “never trims the instrumental-only instruction” | Done |
| MP-09.6 | — | Catalogue clauses are dense production phrases; QC redundancy check | T-V | Done |
| MP-09.7 | Blueprint and notes are unrestricted | Only `C.text` is verified | — | Done |

## 10 — Delivery
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-10.1 | Prompt Desk renders A, B, C, D, E in order | `Delivery.order = ["A","B","C","D","E"]` | T-SE, E2E, E2E-UI | Done |
| MP-10.2 | C in its own bordered copy block; “Characters: N / 1,000” directly beneath | `formatCountLabel` (en-GB number format) | T-V label test, E2E-UI compares label to shown text | Done |
| MP-10.3 | Exact label formats | `settings` labels | T-SE | Done |
| MP-10.4 | Notes in E only, never around the prompt | `delivery.notes` | E2E-UI | Done |

## 11 — Refinement
| ID | UX behaviour | Enforcement | Test | Status |
|---|---|---|---|---|
| MP-11.1 | Refinement Desk: pick symptoms, optional generation note | `refinement.diagnose`; `engine` PROMPT_REFINEMENT | T-SE “reopens only the affected fields…” | Done |
| MP-11.2 | Eleven symptom checkboxes (the nine failure modes, with electronics and bass split both ways) | `refinement.SYMPTOMS` | T-SE | Done |
| MP-11.3 | Only affected fields reopen; others stay locked; explanation shown; new version re-verified; diff of fields and clauses | `DecisionUnlocked` for affected only; fix recommendations; new `PromptVersion` with `parentVersionId`; `diffBlueprints` / `diffPrompts` | T-SE, T-BP “prompt diff”, E2E (13 locks preserved) | Done |

## 12 — Commands
| Command | UX | Enforcement | Test | Status |
|---|---|---|---|---|
| NEW BEAT | Start screen, “New Beat” rail link | `engine` NEW_BEAT | T-SE, E2E | Done |
| PRODUCER MODE | Toggle scoped to session or categories | `engine` PRODUCER_MODE → recommendations; planner skips delegated categories (genre still asked if unknown) | T-SE “Producer Mode proposes but never locks” | Done |
| MANUAL MODE | Editable blueprint form, per-field Confirm | `engine` MANUAL_MODE / MANUAL; planner gap questions only | T-SE “Manual Mode…” | Done |
| REFERENCE MODE | Add-reference panel | `engine` REFERENCE_MODE (refines, never overwrites locks) | T-SE | Done |
| BEAT BLUEPRINT | Blueprint review | `engine` BEAT_BLUEPRINT | T-SE | Done |
| SUNO PROMPT | Prompt Desk A–E | `engine` SUNO_PROMPT → `buildDelivery` → `PromptVersion` | T-SE, E2E | Done |
| PROMPT REFINEMENT | Refinement Desk | `engine` PROMPT_REFINEMENT | T-SE, E2E | Done |
| PROMPT VARIATIONS | Variations panel (choose categories, 2–4) | `engine` PROMPT_VARIATIONS (count clamped 2–4, siblings vary only chosen categories), PROMOTE_VARIATION | T-SE “creates 2–4 verified siblings…” | Done |
| QUALITY CONTROL | QC panel | `engine` QUALITY_CONTROL | T-SE | Done |
| RESET | Confirm dialogue | `engine` RESET → `SessionReset`; saved versions untouched | T-SE “RESET clears creative selections…” | Done |

## 13 — Non-negotiable operating rules
| ID | Covered by |
|---|---|
| MP-13.1 | MP-03.15, MP-03.7 |
| MP-13.2 | MP-03.1 |
| MP-13.3 | MP-03.2 |
| MP-13.4 | MP-03.3 |
| MP-13.5 | MP-03.4 |
| MP-13.6 | MP-02.1 (and Producer Mode never proposes before a genre exists — `engine.producerProposals`) |
| MP-13.7 | MP-02.2 |
| MP-13.8 | MP-03.10 |
| MP-13.9 | MP-05.1 (Partial) |
| MP-13.10 | MP-06.1, MP-06.2 |
| MP-13.11 | MP-07.1 |
| MP-13.12 | MP-07.5 |
| MP-13.13 | MP-09.1 |
| MP-13.14 | MP-09.3, MP-09.4 |
| MP-13.15 | MP-09.4 |
| MP-13.16 | MP-02.11, MP-09.6 |

## Product-plan rules beyond the master prompt
| Rule | Enforcement | Test | Status |
|---|---|---|---|
| Prompt builder only; no SUNO connection, automation or scraping | No network calls to any third party anywhere in the codebase; README and footer notice | Code review | Done |
| Copy disabled unless `withinLimit` | `canCopy` client and server | T-V copy gate | Done |
| Projects, sessions, prompt versions (immutable once delivered), copy history, generation notes | `apps/web/lib/service.ts`, `store.ts` | T-WEB store test, E2E | Done (no search/filter yet) |
| Event store: blueprint is a projection of events | `reducer.replay`; sessions persisted as event logs | T-BP “is a projection…”, T-SE “the stored event log replays to the same state” | Done (undo/redo UI not built) |
| Same rules on the GitHub Pages build | Static build runs the same `createService` → `dispatch` → `applyEvent` and `verifyStylePrompt` in the browser; `RuleViolation` is thrown and nothing is saved | `apps/web/test/browser-store.test.ts`; E2E-UI with `SONORA_URL=…/SONORA/` | Done |
| Hard refresh and shared links work on Pages | Query-string routes are real static files; `not-found.tsx` (404.html) redirects legacy `/studio/:id`, `/projects/:id` | E2E-UI refresh and legacy-link checks | Done |
| 20 producer test sessions end to end (Phase 1 exit criterion) | — | — | Human |
