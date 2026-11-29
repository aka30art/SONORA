# Domain model

| Entity | Type (package) | Notes |
|---|---|---|
| Project | `Project` (blueprint/versions.ts) | Name, tags, status (Idea · In session · Prompt ready · Refining · Final · Archived), session ids |
| Session | `SessionRecord` (apps/web/lib/store.ts) | Event log + meta (pending refinement, last version) + last delivery |
| Session state | `SessionState` (blueprint/types.ts) | Projection: mode, references, 15 fields, open question, asked count, history |
| Blueprint field | `BlueprintField` | `state`: empty · recommended · pending · locked; `value` {selections, manual{text, mode}}; provenance; recommendation |
| Question | `Question` | Category, options (manual option last), selection mode, number |
| Event | `SessionEvent` (blueprint/events.ts) | SessionStarted, ReferencesAnalysed, QuestionAsked, OptionsSelected, ManualEntered, DirectMappingProposed, RecommendationProposed, DecisionConfirmed, DecisionUnlocked, LockedValueRestored, QuestionSkipped, SessionReset, … |
| Prompt version | `PromptVersion` | Immutable once delivered: blueprint snapshot, prompt text, verified count, settings, notes, parent version, kind (main · refinement · variation), copy history, generation notes |
| Setting recommendation | `SettingRecommendation` | name, valuePercent, reason, status (`recommendation_only` · `unconfirmed_control`), label |

Field state colours: locked = cyan + lock; pending = bone outline; recommended = dashed steel/graphite outline.
