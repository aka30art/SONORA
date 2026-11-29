import { describe, expect, it } from "vitest";
import { AUTH_STORAGE_KEY, AuthError, PBKDF2_ITERATIONS, createAuth, hashPassword, verifyPassword } from "../lib/auth";
import { BrowserRepository, BROWSER_STORAGE_KEY } from "../lib/browser-store";
import { createService } from "../lib/service";
import { MemoryStorage } from "./memory-storage";

// Test-only passwords; a low iteration count keeps the suite fast (the app uses PBKDF2_ITERATIONS).
const ADMIN_PW = "admin-test-pass-1";
const USER_PW = "user-test-pass-1";

function setup() {
  const storage = new MemoryStorage();
  const repo = new BrowserRepository(storage);
  const auth = createAuth({ repo, storage, iterations: 1000 });
  const service = createService(() => repo, { owner: () => auth.signedInId() });
  return { storage, repo, auth, service };
}
const code = async (p: Promise<unknown>) => { try { await p; return null; } catch (e) { return e instanceof AuthError ? e.code : String(e); } };

describe("browser accounts", () => {
  it("offers setup only while no account exists, and only once", async () => {
    const { auth } = setup();
    expect(await auth.needsSetup()).toBe(true);
    expect(await code(auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: "different-pass" }))).toBe("password-mismatch");
    expect(await code(auth.setupAdmin({ username: "dev", password: "short", confirm: "short" }))).toBe("password-short");
    expect(await code(auth.setupAdmin({ username: "a b", password: ADMIN_PW, confirm: ADMIN_PW }))).toBe("username-invalid");
    expect(await auth.needsSetup()).toBe(true);
    const admin = await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    expect(admin.role).toBe("admin");
    expect((await auth.currentUser())?.username).toBe("dev");
    expect(await auth.needsSetup()).toBe(false);
    expect(await code(auth.setupAdmin({ username: "dev2", password: ADMIN_PW, confirm: ADMIN_PW }))).toBe("setup-done");
  });

  it("signs in with the right password only, and signs out", async () => {
    const { auth } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    auth.logout();
    expect(await auth.currentUser()).toBeNull();
    expect(await code(auth.login("dev", "wrong-password"))).toBe("bad-credentials");
    expect(await code(auth.login("nobody", ADMIN_PW))).toBe("bad-credentials");
    expect(await auth.currentUser()).toBeNull();
    expect((await auth.login("DEV", ADMIN_PW)).username).toBe("dev");
    expect((await auth.currentUser())?.role).toBe("admin");
  });

  it("stays signed in on this browser until logout", async () => {
    const { storage, repo, auth } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    const again = createAuth({ repo, storage, iterations: 1000 });
    expect((await again.currentUser())?.username).toBe("dev");
    again.logout();
    expect(storage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(await auth.currentUser()).toBeNull();
  });

  it("keeps regular users out of administration", async () => {
    const { auth } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    const u = await auth.addUser({ username: "maya", password: USER_PW });
    expect(u.role).toBe("user");
    auth.logout();
    expect(await code(auth.listUsers())).toBe("not-signed-in");
    await auth.login("maya", USER_PW);
    expect(await code(auth.listUsers())).toBe("not-admin");
    expect(await code(auth.addUser({ username: "x-user", password: USER_PW }))).toBe("not-admin");
    expect(await code(auth.editUser(u.id, { username: "maya2" }))).toBe("not-admin");
    expect(await code(auth.removeUser(u.id))).toBe("not-admin");
  });

  it("adds, edits and removes users", async () => {
    const { auth } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    const u = await auth.addUser({ username: "maya", password: USER_PW });
    expect(await code(auth.addUser({ username: "Maya", password: USER_PW }))).toBe("username-taken");
    expect(await code(auth.addUser({ username: "leo", password: "short" }))).toBe("password-short");
    expect((await auth.listUsers()).map((x) => x.username)).toEqual(["dev", "maya"]);

    const renamed = await auth.editUser(u.id, { username: "maya.k" });
    expect(renamed.username).toBe("maya.k");
    expect(await code(auth.editUser(u.id, { username: "dev" }))).toBe("username-taken");
    await auth.editUser(u.id, { password: "new-user-pass-2" });
    auth.logout();
    expect(await code(auth.login("maya.k", USER_PW))).toBe("bad-credentials");
    expect((await auth.login("maya.k", "new-user-pass-2")).id).toBe(u.id);
    auth.logout();

    await auth.login("dev", ADMIN_PW);
    await auth.removeUser(u.id);
    expect((await auth.listUsers()).map((x) => x.username)).toEqual(["dev"]);
    expect(await code(auth.removeUser(u.id))).toBe("not-found");
  });

  it("never removes the last admin", async () => {
    const { auth } = setup();
    const admin = await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    expect(await code(auth.removeUser(admin.id))).toBe("last-admin");
    expect((await auth.listUsers())).toHaveLength(1);
  });

  it("stores only a salted PBKDF2 hash, never the password", async () => {
    const { storage, auth } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    await auth.addUser({ username: "maya", password: USER_PW });
    const everything = [...storage.data.values()].join("\n");
    expect(everything).not.toContain(ADMIN_PW);
    expect(everything).not.toContain(USER_PW);
    const users = JSON.parse(storage.getItem(BROWSER_STORAGE_KEY)!).users as { password: Record<string, unknown> }[];
    for (const u of users) {
      expect(Object.keys(u.password).sort()).toEqual(["algorithm", "hash", "iterations", "salt"]);
      expect(u.password.algorithm).toBe("PBKDF2-SHA-256");
    }
    expect(users[0]!.password.salt).not.toBe(users[1]!.password.salt);
    const real = await hashPassword(ADMIN_PW);
    expect(real.iterations).toBe(PBKDF2_ITERATIONS);
    expect(await verifyPassword(ADMIN_PW, real)).toBe(true);
    expect(await verifyPassword("not-it", real)).toBe(false);
  });
});

describe("projects per account", () => {
  it("scopes projects to the signed-in user and deletes them on request", async () => {
    const { auth, service } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    await auth.addUser({ username: "maya", password: USER_PW });
    const adminView = await service.startSession({ text: "", mode: "blank_canvas" });
    auth.logout();
    await auth.login("maya", USER_PW);
    expect(await service.listProjects()).toEqual([]);
    expect(await service.projectDetail(adminView.project.id)).toBeNull();
    expect(await service.getSessionView(adminView.session.id)).toBeNull();
    expect(await service.deleteProject(adminView.project.id)).toBeNull();
    const mine = await service.startSession({ text: "", mode: "blank_canvas" });
    expect((await service.listProjects()).map((p) => p.id)).toEqual([mine.project.id]);

    expect(await service.deleteProject(mine.project.id)).toEqual({ deleted: mine.project.id });
    expect(await service.listProjects()).toEqual([]);
    expect(await service.getSessionView(mine.session.id)).toBeNull();
    auth.logout();
    expect(await service.listProjects()).toEqual([]);
    await auth.login("dev", ADMIN_PW);
    expect((await service.listProjects()).map((p) => p.id)).toEqual([adminView.project.id]);
  });

  it("deleting a user deletes their projects, sessions and versions", async () => {
    const { storage, auth, service } = setup();
    await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    const maya = await auth.addUser({ username: "maya", password: USER_PW });
    auth.logout();
    await auth.login("maya", USER_PW);
    const v = await service.startSession({ text: "", mode: "blank_canvas" });
    auth.logout();
    await auth.login("dev", ADMIN_PW);
    const kept = await service.startSession({ text: "", mode: "blank_canvas" });
    await auth.removeUser(maya.id);
    const db = JSON.parse(storage.getItem(BROWSER_STORAGE_KEY)!);
    expect(db.projects.map((p: { id: string }) => p.id)).toEqual([kept.project.id]);
    expect(db.sessions.some((s: { id: string }) => s.id === v.session.id)).toBe(false);
    expect(db.versions.some((x: { projectId: string }) => x.projectId === v.project.id)).toBe(false);
  });

  it("gives projects saved before accounts existed to the first admin", async () => {
    const storage = new MemoryStorage();
    const repo = new BrowserRepository(storage);
    const before = await createService(() => repo).startSession({ text: "", mode: "blank_canvas" });
    expect(before.project.ownerId).toBeUndefined();
    const auth = createAuth({ repo, storage, iterations: 1000 });
    const service = createService(() => repo, { owner: () => auth.signedInId() });
    expect(await service.listProjects()).toEqual([]);
    const admin = await auth.setupAdmin({ username: "dev", password: ADMIN_PW, confirm: ADMIN_PW });
    const list = await service.listProjects();
    expect(list.map((p) => [p.id, p.ownerId])).toEqual([[before.project.id, admin.id]]);
    expect(await service.getSessionView(before.session.id)).not.toBeNull();
  });
});
