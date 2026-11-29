import { DbRepository, emptyDb, type Db } from "./repository";

/** Minimal Storage surface (window.localStorage, or a fake in tests). */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export const BROWSER_STORAGE_KEY = "sonora:db:v1";
/** Left behind by the short-lived browser-accounts build; removed on load. */
export const LEGACY_AUTH_KEY = "sonora:auth:v1";

/**
 * Drops fields from the short-lived browser-accounts build (`users`, `ownerId` on projects),
 * so every project saved in this browser is shown again, whoever "owned" it.
 */
export function stripLegacyAccounts(db: Db): Db {
  const legacy = db as Db & { users?: unknown };
  delete legacy.users;
  for (const p of db.projects ?? []) delete (p as { ownerId?: unknown }).ownerId;
  return db;
}

/**
 * Browser repository for the static GitHub Pages build. Persists the same JSON
 * shape as the Node file store in localStorage, so data stays on this device.
 * Re-reads storage on every load so a second tab sees saved changes.
 */
export class BrowserRepository extends DbRepository {
  constructor(private readonly storage: KeyValueStorage, private readonly key = BROWSER_STORAGE_KEY) {
    super();
    try { storage.removeItem?.(LEGACY_AUTH_KEY); } catch { /* storage blocked */ }
  }

  protected async load(): Promise<Db> {
    const raw = this.storage.getItem(this.key);
    if (!raw) return emptyDb();
    try {
      const db = JSON.parse(raw) as Db;
      return db && db.schemaVersion === 1 ? stripLegacyAccounts(db) : emptyDb();
    } catch {
      return emptyDb();
    }
  }

  protected async persist(db: Db) {
    try {
      this.storage.setItem(this.key, JSON.stringify(db));
    } catch {
      throw new Error("This browser refused to save (storage full or blocked). Your last change was not saved.");
    }
  }
}
