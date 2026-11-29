import type { KeyValueStorage } from "./browser-store";
import type { Repository, UserRecord, UserRole } from "./repository";

/**
 * Browser accounts for the static (GitHub Pages) build.
 *
 * Accounts and the "signed in" marker live in this browser's localStorage, next to the projects.
 * Passwords are never stored: only a random per-account salt and a PBKDF2-SHA-256 hash (Web Crypto).
 * This keeps casual visitors on a shared browser out of each other's projects; it is not a server
 * lock — anyone can open the public URL in another browser, and a page-side check can be bypassed.
 */
export const AUTH_STORAGE_KEY = "sonora:auth:v1";
export const PBKDF2_ITERATIONS = 210_000;
export const USERNAME_PATTERN = /^[\p{L}\p{N}._-]{3,32}$/u;
export const MIN_PASSWORD = 8;

export type AuthErrorCode =
  | "setup-done" | "username-invalid" | "username-taken" | "password-short" | "password-mismatch"
  | "bad-credentials" | "not-signed-in" | "not-admin" | "not-found" | "last-admin";

export class AuthError extends Error {
  constructor(readonly code: AuthErrorCode) { super(code); this.name = "AuthError"; }
}

export type PublicUser = Pick<UserRecord, "id" | "username" | "role" | "createdAt" | "updatedAt">;
const toPublic = ({ id, username, role, createdAt, updatedAt }: UserRecord): PublicUser => ({ id, username, role, createdAt, updatedAt });

type Subtle = Pick<SubtleCrypto, "importKey" | "deriveBits">;
interface CryptoLike { subtle: Subtle; getRandomValues<T extends ArrayBufferView | null>(a: T): T }

const b64 = (bytes: Uint8Array) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(crypto: CryptoLike, password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, key, 256);
  return b64(new Uint8Array(bits));
}

/** Compares two equal-length strings without stopping at the first difference. */
function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hashPassword(password: string, opts: { crypto?: CryptoLike; iterations?: number } = {}): Promise<UserRecord["password"]> {
  const crypto = opts.crypto ?? (globalThis.crypto as unknown as CryptoLike);
  const iterations = opts.iterations ?? PBKDF2_ITERATIONS;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { algorithm: "PBKDF2-SHA-256", iterations, salt: b64(salt), hash: await derive(crypto, password, salt, iterations) };
}

export async function verifyPassword(password: string, stored: UserRecord["password"], crypto: CryptoLike = globalThis.crypto as unknown as CryptoLike) {
  return sameString(await derive(crypto, password, unb64(stored.salt), stored.iterations), stored.hash);
}

export interface AuthOptions {
  repo: Repository;
  storage: KeyValueStorage;
  crypto?: CryptoLike;
  /** Lower only in tests; new hashes always record the count they used. */
  iterations?: number;
  newId?: () => string;
  now?: () => string;
}

export function createAuth(opts: AuthOptions) {
  const { repo, storage } = opts;
  const crypto = opts.crypto ?? (globalThis.crypto as unknown as CryptoLike);
  const iterations = opts.iterations ?? PBKDF2_ITERATIONS;
  const now = opts.now ?? (() => new Date().toISOString());
  const newId = opts.newId ?? (() => `usr_${b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g, "x")}`);
  const key = (u: string) => u.trim().toLocaleLowerCase("en");

  /** Id stored as signed in on this browser (not yet checked against the account list). */
  function signedInId(): string | null {
    try {
      const raw = storage.getItem(AUTH_STORAGE_KEY);
      const id = raw ? (JSON.parse(raw) as { userId?: unknown }).userId : null;
      return typeof id === "string" && id ? id : null;
    } catch { return null; }
  }
  const remember = (id: string) => storage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ userId: id }));
  const forget = () => storage.removeItem(AUTH_STORAGE_KEY);

  async function checkUsername(username: string, exceptId?: string) {
    const u = username.trim();
    if (!USERNAME_PATTERN.test(u)) throw new AuthError("username-invalid");
    if ((await repo.listUsers()).some((x) => x.id !== exceptId && key(x.username) === key(u))) throw new AuthError("username-taken");
    return u;
  }
  function checkPassword(password: string, confirm?: string) {
    if (password.length < MIN_PASSWORD) throw new AuthError("password-short");
    if (confirm !== undefined && confirm !== password) throw new AuthError("password-mismatch");
  }

  async function currentUser(): Promise<PublicUser | null> {
    const id = signedInId();
    if (!id) return null;
    const u = (await repo.listUsers()).find((x) => x.id === id);
    if (!u) { forget(); return null; }
    return toPublic(u);
  }
  async function requireAdmin(): Promise<PublicUser> {
    const me = await currentUser();
    if (!me) throw new AuthError("not-signed-in");
    if (me.role !== "admin") throw new AuthError("not-admin");
    return me;
  }
  async function create(username: string, password: string, role: UserRole): Promise<UserRecord> {
    const t = now();
    const u: UserRecord = { id: newId(), username: await checkUsername(username), role, password: await hashPassword(password, { crypto, iterations }), createdAt: t, updatedAt: t };
    await repo.saveUser(u);
    return u;
  }

  return {
    signedInId,
    currentUser,
    /** True only while no account exists on this browser. */
    async needsSetup() { return (await repo.listUsers()).length === 0; },

    /** One-time: creates the admin, gives it any projects saved before accounts existed, and signs it in. */
    async setupAdmin(input: { username: string; password: string; confirm: string }): Promise<PublicUser> {
      if ((await repo.listUsers()).length > 0) throw new AuthError("setup-done");
      checkPassword(input.password, input.confirm);
      const admin = await create(input.username, input.password, "admin");
      await repo.claimUnownedProjects(admin.id);
      remember(admin.id);
      return toPublic(admin);
    },

    async login(username: string, password: string): Promise<PublicUser> {
      const u = (await repo.listUsers()).find((x) => key(x.username) === key(username));
      // Hash even for an unknown name so both failures take about as long.
      const ok = u ? await verifyPassword(password, u.password, crypto) : (await hashPassword(password, { crypto, iterations }), false);
      if (!u || !ok) throw new AuthError("bad-credentials");
      remember(u.id);
      return toPublic(u);
    },

    logout() { forget(); },

    async listUsers(): Promise<PublicUser[]> {
      await requireAdmin();
      return (await repo.listUsers()).map(toPublic);
    },

    /** Admin only. New accounts are always regular users. */
    async addUser(input: { username: string; password: string }): Promise<PublicUser> {
      await requireAdmin();
      checkPassword(input.password);
      return toPublic(await create(input.username, input.password, "user"));
    },

    /** Admin only. Changes the username and/or sets a new password (blank keeps the current one). */
    async editUser(id: string, patch: { username?: string; password?: string }): Promise<PublicUser> {
      await requireAdmin();
      const u = (await repo.listUsers()).find((x) => x.id === id);
      if (!u) throw new AuthError("not-found");
      const next: UserRecord = { ...u, updatedAt: now() };
      if (patch.username !== undefined && patch.username.trim() !== u.username) next.username = await checkUsername(patch.username, id);
      if (patch.password) { checkPassword(patch.password); next.password = await hashPassword(patch.password, { crypto, iterations }); }
      await repo.saveUser(next);
      return toPublic(next);
    },

    /** Admin only. Deletes the account and all of its projects. The last admin cannot be removed. */
    async removeUser(id: string): Promise<void> {
      await requireAdmin();
      const users = await repo.listUsers();
      const u = users.find((x) => x.id === id);
      if (!u) throw new AuthError("not-found");
      if (u.role === "admin" && users.filter((x) => x.role === "admin").length <= 1) throw new AuthError("last-admin");
      await repo.deleteUser(id);
      if (signedInId() === id) forget();
    },
  };
}

export type Auth = ReturnType<typeof createAuth>;
