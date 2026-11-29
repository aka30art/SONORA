# Settings guidance

Implemented in `packages/prompt-compiler/src/settings.ts`. Values are rounded to 5%. They are **recommendations**, never inserted into the prompt (the settings guard strips control names and percentages from any user text, and prompt-language QC flags leakage as an error).

| Setting | Baseline | Moves up when | Moves down when | Range |
|---|---|---|---|---|
| Weirdness | 35% | experimental options (glitch, granular, modular…) are locked; “push experimental” final direction | conventional tags, “keep it tight” | 15–80% |
| Style Influence | 55% | more locked decisions (detailed style text should be followed) | most locks came from accepted recommendations; “leave room for the producer” | 40–90% |
| Variety (if available) | 35% | experimental choices; “push experimental” | hard-quantised or conventional direction | 10–70% |

Each value carries one short reason, shown in section D.
