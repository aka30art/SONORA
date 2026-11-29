import { describe, expect, it } from "vitest";
import { BrowserRepository, BROWSER_STORAGE_KEY, LEGACY_AUTH_KEY } from "../lib/browser-store";
import { createService } from "../lib/service";
import { MemoryStorage } from "./memory-storage";

const t = "2026-11-29T10:00:00.000Z";
const project = (id: string, extra: Record<string, unknown> = {}) => ({ id, name: `Beat ${id}`, tags: [], status: "Idea", notes: "", createdAt: t, updatedAt: t, sessionIds: [], ...extra });

/** What a browser looks like after the short-lived accounts build: users, owners and a signed-in marker. */
function legacyStorage() {
  const storage = new MemoryStorage();
  storage.setItem(BROWSER_STORAGE_KEY, JSON.stringify({
    schemaVersion: 1,
    projects: [project("p-admin", { ownerId: "usr_a" }), project("p-user", { ownerId: "usr_b" }), project("p-none")],
    sessions: [{ id: "s-user", projectId: "p-user", createdAt: t, updatedAt: t, events: [], meta: {} }],
    versions: [],
    users: [{ id: "usr_a", username: "admin", role: "admin", password: { algorithm: "PBKDF2-SHA-256", iterations: 1, salt: "x", hash: "y" }, createdAt: t, updatedAt: t }],
  }));
  storage.setItem(LEGACY_AUTH_KEY, JSON.stringify({ userId: "usr_a" }));
  return storage;
}

describe("projects without accounts", () => {
  it("shows every project saved in this browser, including ones the accounts build gave an owner", async () => {
    const storage = legacyStorage();
    const service = createService(() => new BrowserRepository(storage));
    expect((await service.listProjects()).map((p) => p.id).sort()).toEqual(["p-admin", "p-none", "p-user"]);
    expect(await service.projectDetail("p-user")).not.toBeNull();
    expect(storage.getItem(LEGACY_AUTH_KEY)).toBeNull();
  });

  it("deletes any project with its sessions and versions, and drops the leftover account data", async () => {
    const storage = legacyStorage();
    const service = createService(() => new BrowserRepository(storage));
    expect(await service.deleteProject("p-user")).toEqual({ deleted: "p-user" });
    expect(await service.deleteProject("p-user")).toBeNull();
    const db = JSON.parse(storage.getItem(BROWSER_STORAGE_KEY)!);
    expect(db.projects.map((p: { id: string }) => p.id).sort()).toEqual(["p-admin", "p-none"]);
    expect(db.sessions).toEqual([]);
    expect(db.users).toBeUndefined();
    expect(db.projects.some((p: Record<string, unknown>) => "ownerId" in p)).toBe(false);
  });

  it("deletes a project created in a real session, versions included", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    let v = await service.startSession({ text: "", mode: "blank_canvas" });
    for (let i = 0; i < 15 && v.session.openQuestion; i++) {
      const q = v.session.openQuestion;
      v = await service.runCommand(v.session.id, { type: "SELECT", questionId: q.id, optionIds: [q.options.find((o) => o.kind === "option")!.id] });
      v = await service.runCommand(v.session.id, { type: "CONFIRM" });
    }
    v = await service.runCommand(v.session.id, { type: "SUNO_PROMPT" });
    expect(v.versions.length).toBeGreaterThan(0);
    await service.deleteProject(v.project.id);
    const db = JSON.parse(storage.getItem(BROWSER_STORAGE_KEY)!);
    expect([db.projects.length, db.sessions.length, db.versions.length]).toEqual([0, 0, 0]);
    expect(await service.getSessionView(v.session.id)).toBeNull();
  });
});
