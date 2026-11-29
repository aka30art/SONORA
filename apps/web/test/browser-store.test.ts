import { describe, expect, it } from "vitest";
import { verifyStylePrompt } from "@sonora/verifier";
import { BrowserRepository, BROWSER_STORAGE_KEY, type KeyValueStorage } from "../lib/browser-store";
import { createService } from "../lib/service";

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
}

describe("BrowserRepository (GitHub Pages runtime)", () => {
  it("persists the same JSON shape as the file store and survives a reload", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    const view = await service.startSession({ text: "", mode: "blank_canvas" });
    const db = JSON.parse(storage.getItem(BROWSER_STORAGE_KEY)!);
    expect(db.schemaVersion).toBe(1);
    expect(Object.keys(db).sort()).toEqual(["projects", "schemaVersion", "sessions", "versions"]);
    const reloaded = createService(() => new BrowserRepository(storage));
    expect((await reloaded.getSessionView(view.session.id))?.session.openQuestion?.category).toBe("genre");
  });

  it("enforces the rules in the browser: a RuleViolation is thrown and nothing is saved", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    const view = await service.startSession({ text: "", mode: "blank_canvas" });
    const before = storage.getItem(BROWSER_STORAGE_KEY);
    await expect(service.runCommand(view.session.id, { type: "CONFIRM" })).rejects.toThrow(/lock-requires-confirm|pending/i);
    expect(storage.getItem(BROWSER_STORAGE_KEY)).toBe(before);
  });

  it("delivers a verified prompt and gates copy on re-verification", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    let v = await service.startSession({ text: "", mode: "blank_canvas" });
    for (let i = 0; i < 15 && v.session.openQuestion; i++) {
      const q = v.session.openQuestion;
      v = await service.runCommand(v.session.id, { type: "SELECT", questionId: q.id, optionIds: [q.options.find((o) => o.kind === "option")!.id] });
      v = await service.runCommand(v.session.id, { type: "CONFIRM" });
    }
    v = await service.runCommand(v.session.id, { type: "SUNO_PROMPT" });
    const d = v.lastDelivery!;
    const check = verifyStylePrompt(d.C.text);
    expect(d.C.countLabel).toBe(`Characters: ${check.count} / 1,000`);
    expect(check.withinLimit).toBe(true);
    const copied = await service.recordCopy(d.versionId);
    expect(copied?.copyHistory).toHaveLength(1);
  });
});
