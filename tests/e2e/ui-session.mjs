#!/usr/bin/env node
/**
 * Browser walk-through of the real UI: Blank Canvas to a delivered prompt, then a Reference-Led start
 * to a delivered prompt. Works against either runtime:
 *   pnpm e2e:ui                                            # dev server, http://localhost:3000
 *   SONORA_URL=http://localhost:4000/SONORA/ pnpm e2e:ui   # static export (pnpm --filter @sonora/web serve:static)
 *   SONORA_URL=https://aka30art.github.io/SONORA/ pnpm e2e:ui   # live GitHub Pages
 * Uses playwright-core with a locally installed Chrome/Chromium (CHROME_PATH, default /usr/bin/google-chrome).
 * Screenshots are written to tests/e2e/output/.
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = (process.env.SONORA_URL ?? "http://localhost:3000").replace(/\/?$/, "/");
const at = (p) => new URL(p, BASE).toString();
const COMMANDS = ["NEW BEAT", "PRODUCER MODE", "MANUAL MODE", "REFERENCE MODE", "BEAT BLUEPRINT", "SUNO PROMPT", "PROMPT REFINEMENT", "PROMPT VARIATIONS", "QUALITY CONTROL", "RESET"];
const out = new URL("./output/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1500, height: 1000 } });
const fail = (m) => { console.error(`✗ ${m}`); process.exitCode = 1; };
const ok = (m) => console.log(`✓ ${m}`);
page.on("pageerror", (e) => fail(`page error: ${e.message}`));

await page.goto(BASE);
await page.screenshot({ path: `${out}01-start.png`, fullPage: true });
const isStatic = (await page.getByTestId("storage-note").count()) > 0;
console.log(`Runtime: ${isStatic ? "static (in-browser engine, localStorage)" : "server (API + JSON file store)"} at ${BASE}`);
await page.getByTestId("start-blank").click();
await page.waitForURL(/\/studio\/?\?id=/);
await page.getByTestId("options").waitFor();
const rail = await page.getByRole("navigation", { name: "Studio commands" }).textContent();
const missing = COMMANDS.filter((c) => !rail.includes(c));
missing.length ? fail(`commands missing: ${missing.join(", ")}`) : ok("all 10 commands present");

// Hard refresh of the studio URL keeps the session (static file + saved state).
const studioUrl = page.url();
const firstQ = await page.getByTestId("question-number").textContent();
await page.reload();
await page.getByTestId("options").waitFor();
(await page.getByTestId("question-number").textContent()) === firstQ ? ok(`hard refresh of ${new URL(studioUrl).pathname}${new URL(studioUrl).search} kept the session`) : fail("refresh lost the open question");
// Legacy path-style link redirects to the static route.
const sid = new URL(studioUrl).searchParams.get("id");
await page.goto(at(`studio/${sid}`));
await page.waitForURL(/\/studio\/?\?id=/);
await page.getByTestId("options").waitFor();
ok(`legacy /studio/${sid} link redirected and loaded`);
await page.screenshot({ path: `${out}02-question-1.png`, fullPage: true });

const PICK = { genre: ["g-dark-trap"], tempo: ["t-142-halftime"], instrumentation: ["i-felt-piano", "i-analogue-pads"], drums: ["d-punchy-kick-clap", "d-rolling-hats", "d-rimshot-shaker"], melodicIdentity: ["m-bell-motif"], bass: ["b-long-808", "b-saturated-sub"], atmosphere: ["a-nocturnal", "a-melancholic"], arrangement: ["ar-atmos-intro", "ar-drums-hook", "ar-mid-breakdown"], soundDesign: ["s-vinyl", "s-risers", "s-tape-stop"], harmony: ["h-aeolian"], productionAesthetic: ["p-warm-tape"], melodicArrangement: ["ma-counter-piano"], mixing: ["x-clean-transients", "x-wide-top"], energy: ["e-peak-release"], finalDirection: ["f-instrumental-only"] };
const ORDER = Object.keys(PICK);
for (let i = 0; i < 15; i++) {
  if (!(await page.getByTestId("options").isVisible().catch(() => false))) break;
  const number = await page.getByTestId("question-number").textContent();
  const cards = await page.locator('[data-testid^="option-"]').count();
  if (cards < 13) fail(`${number}: only ${cards} cards`);
  const lastId = await page.locator('[data-testid^="option-"]').last().getAttribute("data-testid");
  if (lastId !== "option-manual") fail(`${number}: manual option not last`);
  let picked = false;
  for (const cat of ORDER) {
    for (const id of PICK[cat]) {
      const el = page.getByTestId(`option-${id}`);
      if (await el.count()) { await el.click(); await page.waitForTimeout(150); picked = true; }
    }
    if (picked) { ORDER.splice(ORDER.indexOf(cat), 1); break; }
  }
  if (!picked) await page.locator('[data-testid^="option-"]').first().click();
  await page.waitForTimeout(150);
  if (await page.getByTestId("confirm").isDisabled()) fail(`${number}: confirm disabled after selection`);
  if (i === 0) await page.screenshot({ path: `${out}03-pending.png`, fullPage: true });
  await page.getByTestId("confirm").click();
  await page.waitForTimeout(300);
}
await page.screenshot({ path: `${out}04-blueprint-review.png`, fullPage: true });
await page.getByTestId("build-prompt").click();
await page.getByTestId("delivery").waitFor();
const label = await page.getByTestId("char-count").textContent();
const text = await page.getByTestId("prompt-text").textContent();
const n = Array.from(text.normalize("NFC").trim()).length;
console.log(`UI prompt: ${label} (counted ${n})`);
if (label !== `Characters: ${n} / 1,000`) fail("count label does not match the shown text");
if (n < 850 || n > 950) fail(`prompt outside the 850–950 band (${n})`);
if (await page.getByTestId("copy").isDisabled()) fail("copy disabled for a verified prompt"); else ok("copy enabled only after verification within 1,000");
for (const s of ["A", "B", "C", "D", "E"]) if (!(await page.getByTestId(`section-${s}`).count())) fail(`section ${s} missing`);
await page.screenshot({ path: `${out}05-delivery.png`, fullPage: true });
await page.getByTestId("cmd-quality-control").click();
await page.getByTestId("qc").waitFor();
await page.screenshot({ path: `${out}06-quality-control.png`, fullPage: true });

// Refreshing a delivered session still shows the verified prompt.
await page.reload();
await page.getByTestId("delivery").waitFor();
(await page.getByTestId("char-count").textContent()) === label ? ok("delivered prompt survives a hard refresh") : fail("delivery changed after refresh");

// Reference-Led start
await page.goto(BASE);
await page.getByTestId("start-input").fill("Travis Scott — MY EYES");
const mode = await page.getByTestId("mode-preview").textContent();
if (mode !== "REFERENCE-LED") fail(`mode preview was ${mode}`);
await page.getByTestId("start").click();
await page.waitForURL(/\/studio\/?\?id=/);
await page.getByTestId("keep-traits").waitFor();
await page.screenshot({ path: `${out}07-reference-analysis.png`, fullPage: true });
await page.getByTestId("keep-traits").click();
await page.getByTestId("options").waitFor();
await page.screenshot({ path: `${out}08-reference-question.png`, fullPage: true });
(await page.getByTestId("option-g-dark-trap").count()) ? fail("Reference-Led asked genre first") : ok("Reference-Led did not ask genre first");
for (let i = 0; i < 15; i++) {
  if (!(await page.getByTestId("options").isVisible().catch(() => false))) break;
  await page.locator('[data-testid^="option-"]').first().click();
  await page.waitForTimeout(120);
  await page.getByTestId("confirm").click();
  await page.waitForTimeout(250);
}
await page.getByTestId("build-prompt").click();
await page.getByTestId("delivery").waitFor();
const refText = (await page.getByTestId("prompt-text").textContent()) ?? "";
const refLabel = await page.getByTestId("char-count").textContent();
const refN = Array.from(refText.normalize("NFC").trim()).length;
console.log(`Reference-Led prompt: ${refLabel} (counted ${refN})`);
if (refLabel !== `Characters: ${refN} / 1,000` || refN > 1000) fail("reference prompt count invalid");
/travis|scott|my eyes/i.test(refText) ? fail("artist or song name leaked into the prompt") : ok("no artist or song names in the Reference-Led prompt");
await page.screenshot({ path: `${out}09-reference-delivery.png`, fullPage: true });

// Projects: list → project page (static query route) → hard refresh → legacy /projects/:id link.
await page.goto(at("projects"));
await page.locator('a[href*="project"][href*="id="]').first().click();
await page.getByText("New session in this project").waitFor();
const projectUrl = new URL(page.url());
await page.reload();
await page.getByText("New session in this project").waitFor();
await page.goto(at(`projects/${projectUrl.searchParams.get("id")}`));
await page.waitForURL(/\/project\/?\?id=/);
await page.getByText("New session in this project").waitFor();
ok(`project page loads, survives refresh, and legacy /projects/:id redirects`);

await browser.close();
console.log(process.exitCode ? "UI e2e failed." : "UI e2e passed. Screenshots in tests/e2e/output/.");
