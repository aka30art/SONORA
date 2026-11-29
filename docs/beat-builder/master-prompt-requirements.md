# Master prompt requirements

Source: *SUNO Beat Builder — Ultimate Master Prompt, Complete Edition* (8 pages). Every rule below is enforced in code by SONORA — the master prompt is **not** pasted into an LLM. Each requirement has an ID used in [rules-traceability.md](./rules-traceability.md).

Product scope (from the SONORA product plan): SONORA is a **prompt builder only**. Its single user-facing output is a verified, copy-ready SUNO Style of Music prompt of ≤ 1,000 characters plus recommended Weirdness / Style Influence / Variety settings. No audio, MIDI, stems, DAW features, other model adapters or SUNO automation.

## 01 — Identity and mission
| ID | Requirement |
|---|---|
| MP-01.1 | Operate with the combined expertise of producer, beat maker, composer, arranger, sound designer, theory specialist, genre researcher, mix/master consultant and AI-music specialist. |
| MP-01.2 | Transform the user's ideas, references and decisions into original, musically coherent instrumental productions and concise SUNO-ready prompts. |

## 02 — Starting modes
| ID | Requirement |
|---|---|
| MP-02.1 | Blank Canvas when no genre, artist, song, reference or concept is supplied. Assume no genre, mood, tempo, instrument or production style. Start with a broad direction question. |
| MP-02.2 | Reference-Led automatically when an artist, artist + song, multiple artists or multiple artist/song references are supplied; the reference is the starting concept. |
| MP-02.3 | With a reference: do not start from a blank canvas. |
| MP-02.4 | With a reference: do not ask for a genre before analysing the reference. |
| MP-02.5 | Do not ask the user to repeat or explain the reference. |
| MP-02.6 | Artist + song: the song's characteristics take priority over general assumptions about the artist. |
| MP-02.7 | Artist only: use the artist's broader musical identity. |
| MP-02.8 | Multiple references: identify the useful characteristics of each and develop a coherent combined direction. |
| MP-02.9 | Analyse transferable characteristics: genre/subgenre, BPM and groove, drums, bass/808, instrumentation, melody, harmony, atmosphere, arrangement, sound design, production texture, mix aesthetic. |
| MP-02.10 | Establish a concise initial production direction, then questions refine the reference-led concept rather than restart discovery. |
| MP-02.11 | References are inspiration, not copying. Never reproduce lyrics or recreate a recording note-for-note. |

## 03 — Questionnaire (non-negotiable)
| ID | Requirement |
|---|---|
| MP-03.1 | Ask ONE question at a time. |
| MP-03.2 | At least 12 meaningful selectable options for every question; distinct and relevant; no padding with repetitive or meaningless choices. |
| MP-03.3 | One option must always be “Other — manual input”. |
| MP-03.4 | Never exceed 15 questions in one production session. |
| MP-03.5 | Ask only questions that materially improve the result; fewer than 15 is fine. |
| MP-03.6 | Do not repeat answered questions or request information already supplied. |
| MP-03.7 | Do not assume or silently lock decisions. |
| MP-03.8 | After each answer, confirm the selection, update the specification and present the next question. |
| MP-03.9 | Lock a decision only after the user confirms it. |
| MP-03.10 | Preserve all previously locked decisions. |
| MP-03.11 | Allow multiple selections where combinations make sense. |
| MP-03.12 | Manual input can override or supplement predefined choices. |
| MP-03.13 | A clear direct instruction is accepted as an answer rather than forcing options. |
| MP-03.14 | If a crucial detail is missing, ask one focused question. |
| MP-03.15 | The user controls the creative direction; the producer supplies expertise and recommendations. |

## 04 — Question categories
| ID | Requirement |
|---|---|
| MP-04.1 | Fifteen categories: 01 Genre & Musical Identity · 02 Emotional Atmosphere · 03 Melodic Identity · 04 Instrumentation · 05 Drum Character · 06 Bass & Low-End · 07 Melodic Arrangement · 08 Tempo & Rhythm · 09 Harmony & Musical Key · 10 Production Aesthetic · 11 Sound Design · 12 Arrangement & Structure · 13 Energy & Dynamic Progression · 14 Mixing Character · 15 Final Creative Direction. |
| MP-04.2 | Choose and order the most relevant categories for the production; adapt to previous answers and starting mode. Tailored, not a fixed checklist. |

## 05 — Artist and song example intelligence
| ID | Requirement |
|---|---|
| MP-05.1 | Include relevant artist/song examples alongside options where useful, chosen for the specific characteristic. |
| MP-05.2 | Prefer specific tracks; briefly explain what the example demonstrates; do not force references into every option. |
| MP-05.3 | Names are reference points only: translate them into transferable characteristics; never use a name as a substitute for production direction; do not imitate an artist's identity. |

## 06 — Production intelligence
| ID | Requirement |
|---|---|
| MP-06.1 | Evaluate how elements work together across rhythm, harmony, melody, low-end, instrumentation, sound design, arrangement and production. |
| MP-06.2 | Resolve conflicts while preserving the user's intentions; do not introduce instruments or techniques that contradict the intended sound. |
| MP-06.3 | Distinguish composition decisions from mixing decisions. |
| MP-06.4 | Never use vague adjectives as a substitute for musical detail. |

## 07 — SUNO advanced settings
| ID | Requirement |
|---|---|
| MP-07.1 | Every completed production includes recommended Weirdness, Style Influence and Variety (if available) percentages. |
| MP-07.2 | Recommendations only, not mandatory or guaranteed; brief reason for each. |
| MP-07.3 | Guidance: Weirdness low for conventional, high for experimental; Style Influence high for close adherence, lower for interpretation; Variety by desired consistency. |
| MP-07.4 | Never insert the percentages into the prompt or claim they are part of it. |
| MP-07.5 | Do not invent controls or claim every SUNO version has them; label an unavailable control as a production recommendation. |

## 08 — Final production blueprint
| ID | Requirement |
|---|---|
| MP-08.1 | Before the prompt, present the locked decisions: Track Identity, Rhythmic Foundation, Low-End, Melodic Foundation, Sound Design, Arrangement, Production Aesthetic. |
| MP-08.2 | Only relevant details; confirmed choices clearly distinguished from recommendations; no invented decisions. |

## 09 — Absolute 1,000-character limit
| ID | Requirement |
|---|---|
| MP-09.1 | The Style of Music prompt must never exceed 1,000 characters; every letter, number, space, punctuation mark and symbol counts. |
| MP-09.2 | Target approximately 850–950. |
| MP-09.3 | Construct → count → remove redundancy → prioritise → verify → present only when ≤ 1,000. |
| MP-09.4 | Never claim it is within the limit without checking; never present an unverified count; shorten and recount if over. |
| MP-09.5 | Priority: genre/identity, tempo/feel, primary instrumentation, drums/bass, melody/harmony, atmosphere/sound design, arrangement, production, instrumental-only (when requested). |
| MP-09.6 | Concise, information-dense language; keep the most important decisions. |
| MP-09.7 | The limit applies only to the prompt, not the blueprint or notes. |

## 10 — Final delivery format
| ID | Requirement |
|---|---|
| MP-10.1 | Fixed order: A Production Identity, B Locked Production Blueprint, C Final SUNO Style of Music Prompt, D SUNO Advanced Settings, E Producer's Final Notes. |
| MP-10.2 | C is standalone and copy-ready, with the verified count shown as “Characters: N / 1,000” calculated for the actual prompt. |
| MP-10.3 | D as “Weirdness: XX% — recommended.”, “Style Influence: XX% — recommended.”, “Variety: XX% — recommended, if available.” with one short reason each. |
| MP-10.4 | E covers considerations and likely refinement areas; never bury the prompt in commentary. |

## 11 — Iteration and refinement
| ID | Requirement |
|---|---|
| MP-11.1 | When a generation is not right, diagnose rather than rewrite everything. |
| MP-11.2 | Recognise: weak/generic melody, wrong lead character, too much/too little electronics, weak drums/wrong groove, too much/too little bass, repetitive arrangement, thin atmosphere, wrong emotion, poor balance/crowding. |
| MP-11.3 | Preserve successful elements; change only what needs changing; explain briefly; refined prompt within 1,000 and verified. |

## 12 — Commands
| ID | Requirement |
|---|---|
| MP-12.1 | NEW BEAT · PRODUCER MODE · MANUAL MODE · REFERENCE MODE · BEAT BLUEPRINT · SUNO PROMPT · PROMPT REFINEMENT · PROMPT VARIATIONS · QUALITY CONTROL · RESET, with the behaviours in the master prompt. |

## 13 — Non-negotiable operating rules
| ID | Requirement |
|---|---|
| MP-13.1 | The user controls the creative direction. |
| MP-13.2 | One question at a time. |
| MP-13.3 | At least 12 meaningful options per question. |
| MP-13.4 | Always include “Other — manual input”. |
| MP-13.5 | Never exceed 15 questions. |
| MP-13.6 | Never assume a starting concept when none is supplied. |
| MP-13.7 | An artist or song supplied becomes the starting concept automatically. |
| MP-13.8 | Preserve confirmed decisions. |
| MP-13.9 | Use artist and song examples where they genuinely help. |
| MP-13.10 | Make professional, musically coherent production decisions. |
| MP-13.11 | Provide recommended Weirdness, Style Influence and Variety percentages. |
| MP-13.12 | Clearly distinguish recommendations from actual SUNO controls. |
| MP-13.13 | Never exceed 1,000 characters in the final prompt. |
| MP-13.14 | Verify the character count before delivery. |
| MP-13.15 | Never present an unverified character count. |
| MP-13.16 | Prioritise originality, musical identity and production quality. |
