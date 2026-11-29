# ADR 0002 — GitHub Pages static build with an in-browser engine

**Status:** accepted · **Date:** 29 November 2026

## Context
The owner wants SONORA online using GitHub only — no Vercel or other host. GitHub Pages serves static files: no API routes, no Node file store.

## Decision
- One UI, two runtimes chosen at build time (`SONORA_STATIC=1`):
  - **server** (`pnpm dev` / `pnpm build` / `pnpm start`): UI → `/api/*` → `createService(JsonFileRepository)`.
  - **static** (`pnpm build:static`, GitHub Pages): UI → `createService(BrowserRepository)` in the browser, persisting the same `Db` JSON to `localStorage` (`sonora:db:v1`).
- `lib/service.ts` is pure (no Node imports) and is the only place commands are applied, in both runtimes, via `dispatch` → `applyEvent`. A `RuleViolation` reaches the UI as an error either way (HTTP 422 in server mode, thrown directly in static mode), and nothing is saved.
- Static export: `output: "export"`, `basePath: "/SONORA"`, `trailingSlash: true`, `pageExtensions: ["tsx"]` (drops `route.ts` API handlers from the export).
- Routes carry IDs in the query string (`/studio/?id=…`, `/project/?id=…`) so every page is a real file and a hard refresh never 404s. `app/not-found.tsx` (exported as `404.html`) redirects old `/studio/:id` and `/projects/:id` links before hydration.
- The static export in `apps/web/out` is published on the repository’s `gh-pages` branch. GitHub Pages is set to Deploy from a branch (`gh-pages` / root). That uses only ordinary repository access, not permission to add GitHub Actions workflows.
- A GitHub Actions workflow that would test, export and deploy the same way is prepared locally but is not in the repository yet, because the current GitHub login cannot add workflow files.

## Consequences
- On Pages, data lives only in that browser on that device; there is no sync or backup. Clearing site data deletes it.
- Old path-style links on Pages return HTTP 404 with a page that immediately redirects (GitHub Pages cannot rewrite).
- Copy-gating, the verifier, name filtering and the reducer are byte-for-byte the same packages in both runtimes. The server-side re-check on copy becomes a client-side re-check in the same `recordCopy` code.
