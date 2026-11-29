import type { Project, PromptVersion, SessionEvent } from "@sonora/blueprint";
import type { Delivery } from "@sonora/prompt-compiler";
import type { StudioSession } from "@sonora/studio-engine";

/** Persisted session: the event log is the source of truth; state is a projection. */
export interface SessionRecord {
  id: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  events: SessionEvent[];
  meta: StudioSession["meta"];
  lastDelivery?: Omit<Delivery, "compiled" | "qc"> & { versionId: string };
}

/**
 * Repository interface. Two implementations share one JSON shape (`Db`):
 * - `JsonFileRepository` (lib/store.ts, Node) for `pnpm dev` / `pnpm start`;
 * - `BrowserRepository` (lib/browser-store.ts, localStorage) for the static GitHub Pages build.
 * A PostgreSQL implementation can plug in behind the same interface — see docs/architecture/persistence.md.
 */
export interface Repository {
  listProjects(): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  saveProject(p: Project): Promise<void>;
  listSessions(projectId: string): Promise<SessionRecord[]>;
  getSession(id: string): Promise<SessionRecord | null>;
  saveSession(r: SessionRecord): Promise<void>;
  listVersions(projectId: string): Promise<PromptVersion[]>;
  getVersion(id: string): Promise<PromptVersion | null>;
  saveVersion(v: PromptVersion): Promise<void>;
  /** Removes a project with all of its sessions and prompt versions. Returns false if it did not exist. */
  deleteProject(id: string): Promise<boolean>;
  listUsers(): Promise<UserRecord[]>;
  saveUser(u: UserRecord): Promise<void>;
  /** Removes an account and every project it owns (with their sessions and versions). */
  deleteUser(id: string): Promise<boolean>;
  /** Gives every project without an owner to `ownerId`. Returns how many were attached. */
  claimUnownedProjects(ownerId: string): Promise<number>;
}

export type UserRole = "admin" | "user";

/** A browser account. Only a PBKDF2 salt + hash are stored, never the password. */
export interface UserRecord {
  id: string;
  username: string;
  role: UserRole;
  password: { algorithm: "PBKDF2-SHA-256"; iterations: number; salt: string; hash: string };
  createdAt: string;
  updatedAt: string;
}

export interface Db {
  schemaVersion: 1;
  projects: Project[];
  sessions: SessionRecord[];
  versions: PromptVersion[];
  /** Browser accounts (static build). Optional so older saved data still loads. */
  users?: UserRecord[];
}

export const emptyDb = (): Db => ({ schemaVersion: 1, projects: [], sessions: [], versions: [] });

/** Shared read/write logic over an in-memory `Db`; subclasses decide how it is loaded and persisted. */
export abstract class DbRepository implements Repository {
  private queue: Promise<unknown> = Promise.resolve();
  protected abstract load(): Promise<Db>;
  protected abstract persist(db: Db): Promise<void>;

  protected write(fn: (db: Db) => void): Promise<void> {
    const job = this.queue.then(async () => {
      const db = await this.load();
      fn(db);
      await this.persist(db);
    });
    this.queue = job.catch(() => undefined);
    return job;
  }

  private upsert<T extends { id: string }>(list: T[], item: T) {
    const i = list.findIndex((x) => x.id === item.id);
    if (i >= 0) list[i] = item; else list.push(item);
  }

  async listProjects() { return [...(await this.load()).projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); }
  async getProject(id: string) { return (await this.load()).projects.find((p) => p.id === id) ?? null; }
  saveProject(p: Project) { return this.write((db) => this.upsert(db.projects, p)); }
  async listSessions(projectId: string) { return (await this.load()).sessions.filter((s) => s.projectId === projectId); }
  async getSession(id: string) { return (await this.load()).sessions.find((s) => s.id === id) ?? null; }
  saveSession(r: SessionRecord) { return this.write((db) => this.upsert(db.sessions, r)); }
  async listVersions(projectId: string) { return (await this.load()).versions.filter((v) => v.projectId === projectId).sort((a, b) => a.number - b.number); }
  async getVersion(id: string) { return (await this.load()).versions.find((v) => v.id === id) ?? null; }
  saveVersion(v: PromptVersion) { return this.write((db) => this.upsert(db.versions, v)); }

  private removeProjects(db: Db, ids: Set<string>) {
    db.projects = db.projects.filter((p) => !ids.has(p.id));
    db.sessions = db.sessions.filter((s) => !ids.has(s.projectId));
    db.versions = db.versions.filter((v) => !ids.has(v.projectId));
  }

  async deleteProject(id: string) {
    let found = false;
    await this.write((db) => { found = db.projects.some((p) => p.id === id); if (found) this.removeProjects(db, new Set([id])); });
    return found;
  }
  async listUsers() { return [...((await this.load()).users ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt)); }
  saveUser(u: UserRecord) { return this.write((db) => this.upsert((db.users ??= []), u)); }
  async deleteUser(id: string) {
    let found = false;
    await this.write((db) => {
      found = (db.users ?? []).some((u) => u.id === id);
      if (!found) return;
      db.users = db.users!.filter((u) => u.id !== id);
      this.removeProjects(db, new Set(db.projects.filter((p) => p.ownerId === id).map((p) => p.id)));
    });
    return found;
  }
  async claimUnownedProjects(ownerId: string) {
    let n = 0;
    await this.write((db) => { for (const p of db.projects) if (!p.ownerId) { p.ownerId = ownerId; n++; } });
    return n;
  }
}
