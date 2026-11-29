# Persistence

## Phase 1: JSON file store (shipped)
`JsonFileRepository` (`apps/web/lib/store.ts`) implements the `Repository` interface. Data lives in `$SONORA_DATA_DIR/sonora.json` (default `apps/web/.data/sonora.json`, git-ignored). Writes are serialised through a queue and written atomically (temp file + rename). Single-process, single-user: fine for local use and demos, not for multi-instance hosting.

## Static build: browser store (shipped, GitHub Pages)
`BrowserRepository` (`apps/web/lib/browser-store.ts`) implements the same `Repository` interface and stores the same `Db` JSON under the `localStorage` key `sonora:db:v1`. Data stays in that browser on that device: no account, no sync, no server. Clearing site data removes it.

## PostgreSQL path (documented, not implemented)
1. Apply `infra/migrations/0001_init.sql` (workspaces, projects, sessions, session_events, prompt_versions, copy_events, generation_notes).
2. Implement `PostgresRepository` with the same interface: append events to `session_events` (unique `(session_id, seq)` for optimistic concurrency); store a `state` JSONB projection on `sessions` for fast reads, rebuildable with `replay()`.
3. Select it in `repository()` when `DATABASE_URL` is set.
4. Add authentication and workspace scoping before any multi-user deployment (out of scope for this phase; no login wall is used in the builder).
