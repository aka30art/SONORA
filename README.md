# SONORA

**Shape the Sound. Build the Music.**

SONORA is a professional Beat Builder **prompt studio** for SUNO users. A guided session asks one question at a time from a curated catalogue (at least 12 options per question plus *Other — manual input*, never more than 15 questions), locks decisions only when you confirm them, and delivers:

- **A.** Production Identity
- **B.** Locked Production Blueprint
- **C.** One verified, copy-ready SUNO **Style of Music** prompt — `Characters: N / 1,000`, targeting 850–950
- **D.** Recommended Weirdness, Style Influence and Variety (if available) settings — never inside the prompt
- **E.** Producer's Final Notes

Start from a blank canvas or from artist/song references (Reference-Led: song beats artist, multiple references are blended, names never reach the prompt). Producer Mode, Manual Mode, Prompt Refinement, Prompt Variations, Quality Control and versioned projects are included. Runs fully without any LLM or API key.

> **SONORA is a prompt builder only. It does not connect to SUNO**, does not generate audio and does not automate or scrape any service. Copy the prompt into your own SUNO account and set the sliders there.

## Quick start

Requires Node.js 20+ and pnpm 10.

```bash
pnpm install
pnpm dev       # http://localhost:3000
pnpm test      # unit tests for every rule (Vitest, via Turborepo)
pnpm build     # typecheck packages + production Next.js build
```

End-to-end checks (with `pnpm dev` running):

```bash
pnpm e2e       # HTTP walk: Blank Canvas, refinement, variations, Reference-Led
pnpm e2e:ui    # browser walk with Playwright (needs Chrome at /usr/bin/google-chrome or CHROME_PATH)
```

Data is stored in a local JSON file (`apps/web/.data/sonora.json`, or `$SONORA_DATA_DIR`).

## Repository layout

```
apps/web                     Next.js app: studio UI, projects, API route handlers, JSON file store
packages/verifier            1,000-character verifier, name filter, settings guard, prompt-language QC
packages/blueprint           categories, types, events, rule-guarding reducer, versions and diffs
packages/question-engine     curated catalogue, option validator, planner, direct-instruction parser
packages/reference-analysis  starting-mode resolution and reference trait blending
packages/prompt-compiler     prompt compiler, settings, Quality Control, delivery A–E
packages/studio-engine       session state machine and the 10 commands
packages/ui, packages/config design tokens, shared tsconfig
docs/                        requirements, rules traceability, architecture, SUNO facts, brand, product
infra/migrations             PostgreSQL schema proposal (not used in Phase 1)
```

Every master-prompt rule is mapped to code and tests in [docs/beat-builder/rules-traceability.md](docs/beat-builder/rules-traceability.md).
