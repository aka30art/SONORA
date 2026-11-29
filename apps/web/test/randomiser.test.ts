import { describe, expect, it } from "vitest";
import { BrowserRepository } from "../lib/browser-store";
import { createService } from "../lib/service";
import { MemoryStorage } from "./memory-storage";

describe("Randomiser through the service (the same code the static build runs)", () => {
  it("starts a fresh randomised beat per mode: no question asked, prompt built and saved, version 1", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    for (const mode of ["perfect", "surprise", "chaos"] as const) {
      const v = await service.startSession({ randomise: { mode, seed: 123 } });
      expect(v.session.questionsAsked).toBe(0);
      expect(v.session.phase).toBe("delivered");
      expect(v.project.name).toMatch(new RegExp(`^Randomiser · ${mode[0]!.toUpperCase()}${mode.slice(1)} · `));
      expect(v.lastDelivery!.C.countLabel).toMatch(/^Characters: \d+ \/ 1,000$/);
      expect(v.versions).toHaveLength(1);
      expect(v.message).toMatch(new RegExp(`^Randomiser · ${mode[0]!.toUpperCase()}`, "i"));
    }
  });

  it("RANDOMISE inside a session numbers the next version and keeps locked decisions", async () => {
    const storage = new MemoryStorage();
    const service = createService(() => new BrowserRepository(storage));
    let v = await service.startSession({ text: "", mode: "blank_canvas" });
    v = await service.runCommand(v.session.id, { type: "SELECT", questionId: v.session.openQuestion!.id, optionIds: ["mg-house"] });
    v = await service.runCommand(v.session.id, { type: "CONFIRM" });
    v = await service.runCommand(v.session.id, { type: "RANDOMISE", mode: "surprise", seed: 5 });
    expect(v.session.fields.genre.value!.selections[0]!.optionId).toBe("mg-house");
    v = await service.runCommand(v.session.id, { type: "RANDOMISE", mode: "chaos", seed: 6 });
    expect(v.versions.map((x) => x.number).sort()).toEqual([1]);
    expect(v.message).toMatch(/every department is already locked/);
  });
});
