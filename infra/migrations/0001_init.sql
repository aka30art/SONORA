-- SONORA PostgreSQL schema (proposal; not used by Phase 1, which ships a JSON file store).
-- See docs/architecture/persistence.md.

CREATE TABLE workspaces (
  id          uuid PRIMARY KEY,
  name        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE projects (
  id            uuid PRIMARY KEY,
  workspace_id  uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name          text NOT NULL,
  tags          text[] NOT NULL DEFAULT '{}',
  status        text NOT NULL DEFAULT 'Idea'
                CHECK (status IN ('Idea','In session','Prompt ready','Refining','Final','Archived')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id          uuid PRIMARY KEY,
  project_id  uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  state       jsonb NOT NULL,            -- projection, rebuildable by replaying session_events
  meta        jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE session_events (
  session_id  uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  seq         integer NOT NULL,
  type        text NOT NULL,
  payload     jsonb NOT NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_id, seq)
);

CREATE TABLE prompt_versions (
  id                 uuid PRIMARY KEY,
  project_id         uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  session_id         uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  parent_version_id  uuid REFERENCES prompt_versions(id),
  number             integer NOT NULL,
  kind               text NOT NULL CHECK (kind IN ('main','refinement','variation')),
  blueprint          jsonb NOT NULL,
  prompt_text        text NOT NULL,
  verified_count     integer NOT NULL CHECK (verified_count BETWEEN 1 AND 1000),
  settings           jsonb NOT NULL,
  notes              jsonb NOT NULL DEFAULT '[]',
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, number)
);

CREATE TABLE copy_events (
  id          bigserial PRIMARY KEY,
  version_id  uuid NOT NULL REFERENCES prompt_versions(id) ON DELETE CASCADE,
  count       integer NOT NULL,
  at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE generation_notes (
  id          bigserial PRIMARY KEY,
  version_id  uuid NOT NULL REFERENCES prompt_versions(id) ON DELETE CASCADE,
  text        text NOT NULL,
  rating      smallint CHECK (rating BETWEEN 1 AND 5),
  symptoms    text[] NOT NULL DEFAULT '{}',
  at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX projects_workspace_idx ON projects (workspace_id, updated_at DESC);
CREATE INDEX versions_project_idx ON prompt_versions (project_id, number DESC);
