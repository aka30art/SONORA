import { promises as fs } from "node:fs";
import path from "node:path";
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
 * Repository interface. Phase 1 ships a JSON file implementation so the app
 * runs with no database. A PostgreSQL implementation (events + projections)
 * plugs in behind the same interface — see docs/architecture/persistence.md.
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
}

interface Db {
  schemaVersion: 1;
  projects: Project[];
  sessions: SessionRecord[];
  versions: PromptVersion[];
}

const empty = (): Db => ({ schemaVersion: 1, projects: [], sessions: [], versions: [] });

export class JsonFileRepository implements Repository {
  private queue: Promise<unknown> = Promise.resolve();
  private cache: Db | null = null;
  constructor(private readonly file: string) {}

  private async load(): Promise<Db> {
    if (this.cache) return this.cache;
    try {
      this.cache = JSON.parse(await fs.readFile(this.file, "utf8")) as Db;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      this.cache = empty();
    }
    return this.cache;
  }

  private async persist(db: Db) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 1));
    await fs.rename(tmp, this.file); // atomic replace
  }

  private write(fn: (db: Db) => void): Promise<void> {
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
}

const g = globalThis as unknown as { __sonoraRepo?: Repository };

export function repository(): Repository {
  if (!g.__sonoraRepo) {
    const dir = process.env.SONORA_DATA_DIR ?? path.join(process.cwd(), ".data");
    g.__sonoraRepo = new JsonFileRepository(path.join(dir, "sonora.json"));
  }
  return g.__sonoraRepo;
}
