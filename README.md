# SONORA

**Shape the Sound. Build the Music.**

SONORA is a professional Beat Builder **prompt studio** for SUNO users. A guided session asks one question at a time — the main genre first (all 30), then a sub-genre of it, then the details — from a curated catalogue (at least 12 options per question plus *Show different options* for a fresh set and *Other — manual input*, never more than 20 questions), locks decisions only when you confirm them, and delivers:

- **A.** Production Identity
- **B.** Locked Production Blueprint
- **C.** One verified, copy-ready SUNO **Style of Music** prompt — `Characters: N / 1,000`, targeting 850–950
- **D.** Recommended Weirdness, Style Influence and Variety (if available) settings — never inside the prompt
- **E.** Producer's Final Notes

Start from a blank canvas or from artist/song references (Reference-Led: song beats artist, multiple references are blended, names never reach the prompt). Producer Mode, Manual Mode, Prompt Refinement, Prompt Variations, Quality Control and versioned projects are included. Runs fully without any LLM or API key.

**Randomiser** (start page, or the RANDOMISER command in a session) rolls every department of the blueprint with a seeded random generator and builds the prompt straight away. Every pick is locked like an accepted recommendation, so it can be unlocked, refined or continued. In a session, decisions you already locked are kept.

- **Perfect** — a random main genre and sub-genre, then every department from options annotated with the same style families (sub-genre families first), with no declared conflicts, no opposed tags (slow/fast, soft/aggressive, dark/bright…) and re-rolled until Quality Control raises no warnings and the prompt is 850–950 characters. Coherence is only as good as the catalogue's family and tag annotations.
- **Surprise** — half the departments (a seeded shuffle, never Main Genre, Sub-Genre or Final Direction) deliberately borrow from one contrasting family; the other half follow the genre. Declared conflicts are still avoided.
- **Chaos** — every department picked independently from the whole catalogue; nothing is corrected (Quality Control lists the clashes) and a higher Weirdness is recommended outside the prompt.

> **SONORA is a prompt builder only. It does not connect to SUNO**, does not generate audio and does not automate or scrape any service. Copy the prompt into your own SUNO account and set the sliders there.

## Use it online

**https://aka30art.github.io/SONORA/** — hosted on GitHub Pages from the `gh-pages` branch of this repository.

- The public site is a **static build**: the same rule engine and 1,000-character verifier run in your browser. No server, no AI key, no login.
- **Projects, sessions and prompt versions are saved in your browser on that device** (localStorage). They are not synced, and clearing site data removes them. Another browser or device starts empty.
- There is no sign-in. Past projects can be deleted from the project list or the project page (after a confirmation); this also deletes their sessions and prompt versions.
- It still does not connect to SUNO: copy the prompt into your own SUNO account.
- **The interface is available in English, Czech and German** (switch EN / CS / DE in the header); the SUNO prompt itself always stays in English.

## Run it locally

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
pnpm e2e:ui    # browser walk with Playwright (needs Chrome at /usr/bin/google-chrome or CHROME_PATH); SONORA_URL picks the target
```

Locally, `pnpm dev` runs the Node version: the same UI calls an API that saves to a JSON file (`apps/web/.data/sonora.json`, or `$SONORA_DATA_DIR`).

To build and preview the GitHub Pages version locally:

```bash
pnpm build:static    # static export to apps/web/out with base path /SONORA
pnpm serve:static    # serves it like GitHub Pages at http://localhost:4000/SONORA/
SONORA_URL=http://localhost:4000/SONORA/ pnpm e2e:ui
```

Deployment is GitHub only. `pnpm build:static` writes `apps/web/out`; the contents of that folder are published on the `gh-pages` branch (Pages → Source → Deploy from a branch → `gh-pages` / root). Rebuild and update that branch to publish a change. An optional GitHub Actions workflow for the same publish is kept locally until the GitHub login has permission to add workflow files.

## Repository layout

```
apps/web                     Next.js app: studio UI, projects; API + JSON file store (Node) or in-browser engine + localStorage (Pages)
packages/verifier            1,000-character verifier, name filter, settings guard, prompt-language QC
packages/blueprint           categories, types, events, rule-guarding reducer, versions and diffs
packages/question-engine     curated catalogue, option validator, planner, direct-instruction parser
scripts/catalogue            source text for the extended catalogue (EN/CS/DE); `python3 scripts/catalogue/build.py`
                             regenerates the TypeScript, `--check` fails if the generated files drift
packages/reference-analysis  starting-mode resolution and reference trait blending
packages/prompt-compiler     prompt compiler, settings, Quality Control, delivery A–E
packages/studio-engine       session state machine and the 10 commands
packages/i18n                EN/CS/DE interface text and beginner-friendly option explanations (display only; the prompt stays English)
packages/ui, packages/config design tokens, shared tsconfig
docs/                        requirements, rules traceability, architecture, SUNO facts, brand, product
infra/migrations             PostgreSQL schema proposal (not used in Phase 1)
```

Every master-prompt rule is mapped to code and tests in [docs/beat-builder/rules-traceability.md](docs/beat-builder/rules-traceability.md).
