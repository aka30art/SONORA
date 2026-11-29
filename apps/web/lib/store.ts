import { promises as fs } from "node:fs";
import path from "node:path";
import { DbRepository, emptyDb, type Db, type Repository } from "./repository";

export type { Db, Repository, SessionRecord } from "./repository";

/** Node JSON file store for `pnpm dev` / `pnpm start`. Atomic writes through a queue. */
export class JsonFileRepository extends DbRepository {
  private cache: Db | null = null;
  constructor(private readonly file: string) { super(); }

  protected async load(): Promise<Db> {
    if (this.cache) return this.cache;
    try {
      this.cache = JSON.parse(await fs.readFile(this.file, "utf8")) as Db;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      this.cache = emptyDb();
    }
    return this.cache;
  }

  protected async persist(db: Db) {
    await fs.mkdir(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 1));
    await fs.rename(tmp, this.file); // atomic replace
  }
}

const g = globalThis as unknown as { __sonoraRepo?: Repository };

export function repository(): Repository {
  if (!g.__sonoraRepo) {
    const dir = process.env.SONORA_DATA_DIR ?? path.join(process.cwd(), ".data");
    g.__sonoraRepo = new JsonFileRepository(path.join(dir, "sonora.json"));
  }
  return g.__sonoraRepo;
}
