import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../../../scripts/catalogue/build.py", import.meta.url));
const python = spawnSync("python3", ["--version"]).status === 0;

describe("generated catalogue", () => {
  it.skipIf(!python)("catalogue-extra.ts and options-c.ts match scripts/catalogue/*.txt", () => {
    const r = spawnSync("python3", [script, "--check"], { encoding: "utf-8" });
    expect(r.stdout + r.stderr).toMatch(/in sync/);
    expect(r.status).toBe(0);
  });
});
