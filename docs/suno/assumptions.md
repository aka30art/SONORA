# SUNO — assumptions

| Assumption | Status | How SONORA handles it |
|---|---|---|
| Style of Music limit is 1,000 characters | Third-party sources only; not found on Suno's own pages | Enforced regardless (the master prompt requires it). Held in `SUNO_PROMPT_CONFIG.maxStyleChars`, so it can change in one place. |
| Target band 850–950 | Master-prompt guidance | `SUNO_PROMPT_CONFIG.targetBand`; a session with few locked decisions may land below the band — still valid, with a note in section E. |
| SUNO counts characters as Unicode code points after trimming | Assumption | `Array.from(text.normalize("NFC").trim()).length`; compiler output is ASCII-dominant so counting differences are unlikely. See ADR 0001. |
| Variety control exists | Not confirmed on Suno's pages | Shown as “recommended, if available” with status `unconfirmed_control`. |
| Weirdness / Style Influence percentages map linearly to the sliders | Assumption | Shown as recommendations with reasons, never guarantees. |
