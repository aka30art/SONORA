#!/usr/bin/env node
/**
 * Reference-Led walk-through for the expanded reference library (batch 1):
 *   (a) a newly added artist, (b) a newly added Artist — Song, (c) an unknown name with style words
 *   (the smarter fallback), then CS and DE of (b). The analysis is kept, every remaining question is
 *   answered with its first option, and the prompt is built. Writes screenshots and the exact
 *   `Characters: N / 1,000` lines (page text) to tests/e2e/output/.
 *   SONORA_URL=http://localhost:4000/SONORA/ node tests/e2e/reference-library.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = (process.env.SONORA_URL ?? "http://localhost:3000").replace(/\/?$/, "/");
const out = new URL("./output/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
const fail = (m) => { console.error(`✗ ${m}`); process.exitCode = 1; };
const ok = (m) => console.log(`✓ ${m}`);
page.on("pageerror", (e) => fail(`page error: ${e.message}`));
const results = {};

const CASES = [
  { key: "a-new-artist", input: "Kendrick Lamar", names: /kendrick|lamar/i, expect: "Kendrick Lamar" },
  { key: "b-new-artist-song", input: "Bob Marley — Is This Love", names: /marley|is this love/i, expect: "Is This Love" },
  { key: "c-unknown-style-words", input: "Nobody Famous — sad rhodes with vinyl crackle at 140 bpm over a sliding 808", names: /nobody famous/i, expect: "Nobody Famous" },
];

async function run(c) {
  await page.goto(BASE);
  await page.getByTestId("lang-en").click();
  await page.getByTestId("start-input").fill(c.input);
  const mode = await page.getByTestId("mode-preview").textContent();
  mode === "REFERENCE-LED" ? ok(`${c.key}: mode preview Reference-Led`) : fail(`${c.key}: mode preview ${mode}`);
  await page.getByTestId("start").click();
  await page.waitForURL(/\/studio\/?\?id=/);
  await page.getByTestId("keep-traits").waitFor();
  const analysis = await page.locator("main").innerText();
  analysis.includes(c.expect) ? ok(`${c.key}: analysis names the reference (${c.expect})`) : fail(`${c.key}: analysis does not show ${c.expect}`);
  await page.screenshot({ path: `${out}reflib-${c.key}-analysis.png`, fullPage: true });
  await page.getByTestId("keep-traits").click();
  await page.getByTestId("options").waitFor();
  (await page.locator('[data-testid^="option-mg-"]').count()) ? fail(`${c.key}: asked main genre after the analysis`) : ok(`${c.key}: analysis first, no genre question`);
  for (let i = 0; i < 20; i++) {
    if (!(await page.getByTestId("options").isVisible().catch(() => false))) break;
    await page.locator('[data-testid^="option-"]').first().click();
    await page.waitForTimeout(120);
    await page.getByTestId("confirm").click();
    await page.waitForTimeout(250);
  }
  await page.getByTestId("build-prompt").click();
  await page.getByTestId("delivery").waitFor();
  const text = (await page.getByTestId("prompt-text").textContent()) ?? "";
  const label = (await page.getByTestId("char-count").textContent()) ?? "";
  const n = Array.from(text.normalize("NFC").trim()).length;
  label === `Characters: ${n} / 1,000` && n <= 1000 ? ok(`${c.key}: “${label}”`) : fail(`${c.key}: label “${label}” for ${n}`);
  c.names.test(text) ? fail(`${c.key}: reference name leaked into the prompt`) : ok(`${c.key}: no reference name in the prompt`);
  await page.screenshot({ path: `${out}reflib-${c.key}-prompt.png`, fullPage: true });
  await page.getByTestId("char-count").screenshot({ path: `${out}reflib-${c.key}-count.png` });
  results[c.key] = { input: c.input, label, counted: n, prompt: text };
  return { text, label };
}

for (const c of CASES) {
  const r = await run(c);
  if (c.key === "b-new-artist-song") {
    for (const l of ["cs", "de"]) {
      await page.getByTestId(`lang-${l}`).click();
      await page.waitForFunction((h) => document.documentElement.lang === h, l);
      const t = (await page.getByTestId("prompt-text").textContent()) ?? "";
      const lab = (await page.getByTestId("char-count").textContent()) ?? "";
      t === r.text && lab === r.label ? ok(`${l}: prompt and “${lab}” unchanged`) : fail(`${l}: prompt or count changed`);
      await page.screenshot({ path: `${out}reflib-${c.key}-prompt-${l}.png`, fullPage: true });
      results[`${c.key}-${l}`] = { label: lab };
    }
    await page.getByTestId("lang-en").click();
  }
}
writeFileSync(`${out}reference-library.json`, JSON.stringify(results, null, 2));
await browser.close();
if (!process.exitCode) console.log("Reference library e2e passed. Screenshots and character lines in tests/e2e/output/.");
