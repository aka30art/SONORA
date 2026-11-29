import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { JsonFileRepository } from "../lib/store";

describe("JsonFileRepository", () => {
  it("persists projects, sessions and versions behind the repository interface", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "sonora-"));
    const file = path.join(dir, "sonora.json");
    const repo = new JsonFileRepository(file);
    const t = "2026-11-29T09:00:00.000Z";
    await Promise.all([
      repo.saveProject({ id: "p1", name: "Night drive", tags: [], status: "Idea", notes: "", createdAt: t, updatedAt: t, sessionIds: [] }),
      repo.saveSession({ id: "s1", projectId: "p1", createdAt: t, updatedAt: t, events: [], meta: {} }),
    ]);
    const fresh = new JsonFileRepository(file);
    expect((await fresh.getProject("p1"))?.name).toBe("Night drive");
    expect((await fresh.listSessions("p1")).map((s) => s.id)).toEqual(["s1"]);
    expect(JSON.parse(readFileSync(file, "utf8")).schemaVersion).toBe(1);
    expect(await fresh.deleteProject("p1")).toBe(true);
    const after = new JsonFileRepository(file);
    expect(await after.getProject("p1")).toBeNull();
    expect(await after.listSessions("p1")).toEqual([]);
    expect(await after.deleteProject("p1")).toBe(false);
  });
});
