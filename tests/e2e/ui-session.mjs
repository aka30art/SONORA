#!/usr/bin/env node
/**
 * Browser walk-through of the real UI: Blank Canvas to a delivered prompt, then a Reference-Led start
 * to a delivered prompt. Works against either runtime:
 *   pnpm e2e:ui                                            # dev server, http://localhost:3000
 *   SONORA_URL=http://localhost:4000/SONORA/ pnpm e2e:ui   # static export (pnpm --filter @sonora/web serve:static)
 *   SONORA_URL=https://aka30art.github.io/SONORA/ pnpm e2e:ui   # live GitHub Pages
 * Uses playwright-core with a locally installed Chrome/Chromium (CHROME_PATH, default /usr/bin/google-chrome).
 * Screenshots are written to tests/e2e/output/.
 * Q1 lists every main genre, Q2 the sub-genres of the locked main; "Show different options" gives a
 * fresh set without using a question; after Confirm the next question's heading is in the viewport.
 * The last part switches the UI to Czech and German and checks that the SUNO prompt stays English.
 * On the static build it first loads data left by the old browser-accounts build and checks that every
 * project is shown with no sign-in and can be deleted. At the end it deletes a project through the UI (EN/CS/DE confirm).
 */
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const BASE = (process.env.SONORA_URL ?? "http://localhost:3000").replace(/\/?$/, "/");
const at = (p) => new URL(p, BASE).toString();
const COMMANDS = ["NEW BEAT", "PRODUCER MODE", "MANUAL MODE", "REFERENCE MODE", "BEAT BLUEPRINT", "SUNO PROMPT", "PROMPT REFINEMENT", "PROMPT VARIATIONS", "QUALITY CONTROL", "RANDOMISER", "RESET"];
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
if (isStatic) await legacyAccountsData();
await page.getByTestId("start-blank").click();
await page.waitForURL(/\/studio\/?\?id=/);
await page.getByTestId("options").waitFor();
const rail = await page.getByRole("navigation", { name: "Studio commands" }).textContent();
const missing = COMMANDS.filter((c) => !rail.includes(c));
missing.length ? fail(`commands missing: ${missing.join(", ")}`) : ok(`all ${COMMANDS.length} commands present`);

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
const mainCards = await page.locator('[data-testid^="option-mg-"]').count();
mainCards === 30 ? ok("Q1 lists all 30 main genres") : fail(`Q1 lists ${mainCards} main genres`);
const enSummary = (await page.getByTestId("option-mg-trap").getByTestId("option-summary").textContent()) ?? "";
const enWords = enSummary.trim().split(/\s+/).length;
enWords >= 25 && enWords <= 45 ? ok(`EN card explanation is ${enWords} words`) : fail(`EN card explanation has ${enWords} words`);

const headingInView = async () => {
  const box = await page.getByTestId("question-section").locator("h2").boundingBox();
  return box && box.y >= 0 && box.y < 160 ? box.y : null;
};
const tail2 = () => page.getByTestId("options").evaluate((el) => [...el.children].slice(-2).map((c) => c.getAttribute("data-testid")));
const optionIds = () => page.getByTestId("options").evaluate((el) => [...el.querySelectorAll(":scope > button[data-testid^='option-']")].map((c) => c.getAttribute("data-testid")).filter((t) => t !== "option-refresh"));
const PICK = { genre: ["mg-trap"], subgenre: ["g-dark-trap", "sg-cinematic-trap"], tempo: ["t-142-halftime"], instrumentation: ["i-felt-piano", "i-analogue-pads"], drums: ["d-punchy-kick-clap", "d-rolling-hats", "d-rimshot-shaker"], melodicIdentity: ["m-bell-motif"], bass: ["b-long-808", "b-saturated-sub"], atmosphere: ["a-nocturnal", "a-melancholic"], arrangement: ["ar-atmos-intro", "ar-drums-hook", "ar-mid-breakdown"], soundDesign: ["s-vinyl", "s-risers", "s-tape-stop"], harmony: ["h-aeolian"], productionAesthetic: ["p-warm-tape"], melodicArrangement: ["ma-counter-piano"], mixing: ["x-clean-transients", "x-wide-top"], energy: ["e-peak-release"], finalDirection: ["f-instrumental-only"] };
const ORDER = Object.keys(PICK);
let maxNumber = 0;
for (let i = 0; i < 20; i++) {
  if (!(await page.getByTestId("options").isVisible().catch(() => false))) break;
  const number = await page.getByTestId("question-number").textContent();
  maxNumber = Math.max(maxNumber, Number(/\d+/.exec(number)[0]));
  if (!/ of up to 20$/.test(number)) fail(`question number reads “${number}”`);
  const counterText = await page.getByTestId("question-counter").textContent();
  if (!/^\d+ \/ 20$/.test(counterText)) fail(`counter reads “${counterText}”`);
  if (i === 15) { await page.screenshot({ path: `${out}counter-20-q16.png` }); ok(`${number}: asked beyond question 15, counter “${counterText}”`); }
  const cards = await page.locator('[data-testid^="option-"]').count();
  if (cards < 13) fail(`${number}: only ${cards} cards`);
  const [beforeLast, lastId] = await tail2();
  if (lastId !== "option-manual") fail(`${number}: manual option not last`);
  if (beforeLast !== "option-refresh") fail(`${number}: refresh card is not just before Other (${beforeLast})`);
  if (i === 3) {
    // "Show different options" on a later question: same question, same count, a fresh set.
    const counter = await page.getByTestId("question-counter").textContent();
    const before = await optionIds();
    await page.getByTestId("option-refresh").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}refresh-before.png` });
    await page.getByTestId("option-refresh").click();
    await page.getByTestId("refresh-note").waitFor();
    const after = await optionIds();
    const fresh = after.filter((x) => !before.includes(x)).length;
    const same = (await page.getByTestId("question-number").textContent()) === number && (await page.getByTestId("question-counter").textContent()) === counter;
    same && fresh > 0 && (await tail2())[1] === "option-manual" ? ok(`${number}: refresh showed ${fresh} new options; same question, counter still ${counter}, Other last`) : fail(`${number}: refresh wrong (fresh ${fresh}, same ${same})`);
    (await headingInView()) !== null ? ok(`${number}: after refresh the question heading is at the top`) : fail(`${number}: refresh left the heading off screen`);
    await page.screenshot({ path: `${out}refresh-after.png` });
    // Keep the scripted path: refresh until this category's picks are back on the page.
    const cat = ORDER.find((c) => PICK[c].some((id) => before.includes(`option-${id}`)));
    for (let r = 0; cat && r < 8 && !(await page.getByTestId(`option-${PICK[cat][0]}`).count()); r++) {
      await page.getByTestId("option-refresh").click();
      await page.waitForTimeout(250);
    }
  }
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
  await page.waitForFunction(() => !document.querySelector('[data-testid="confirm"]')?.disabled, null, { timeout: 5000 }).catch(() => fail(`${number}: confirm disabled after selection`));
  if (i === 0) await page.screenshot({ path: `${out}03-pending.png`, fullPage: true });
  await page.getByTestId("confirm").scrollIntoViewIfNeeded();
  await page.getByTestId("confirm").click();
  await page.waitForTimeout(300);
  if (await page.getByTestId("question-section").count()) {
    const y = await headingInView();
    y !== null ? (i < 2 || i >= 14 ? ok(`after Confirm on ${number}: next heading at y=${Math.round(y)} in the viewport`) : null) : fail(`after Confirm on ${number}: next heading not at the top of the viewport`);
    if (i === 0) {
      await page.screenshot({ path: `${out}viewport-after-confirm.png` });
      const subs = await page.locator('[data-testid^="option-g-"], [data-testid^="option-sg-"]').count();
      (await page.getByTestId("option-g-dark-trap").count()) && subs >= 12 ? ok(`Q2 after Trap shows ${subs} Trap sub-genres`) : fail(`Q2 after Trap shows ${subs} sub-genres`);
      await page.screenshot({ path: `${out}q2-trap-subgenres.png`, fullPage: true });
    }
  } else {
    const box = await page.getByTestId("studio-main").boundingBox();
    box && box.y >= -20 && box.y < 160 ? ok("questioning finished: the review is scrolled to the top") : fail(`review not at the top (y=${box?.y})`);
  }
}
maxNumber === 16 ? ok(`full Blank Canvas walk asked ${maxNumber} questions (all 16 categories, cap 20)`) : fail(`walk asked ${maxNumber} questions`);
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
(await page.locator('[data-testid^="option-mg-"]').count()) ? fail("Reference-Led asked main genre after the analysis was kept") : ok("Reference-Led did not ask genre first (analysis first, kept traits)");
for (let i = 0; i < 20; i++) {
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

// Language switch: EN / CS / DE. The interface changes; the SUNO prompt and its count label do not.
const LANGS = {
  cs: { html: "cs", nav: "Nový beat", confirm: "Potvrdit a zamknout", commands: "Příkazy", qc: "KONTROLA KVALITY", copy: "Kopírovat prompt", qn: "Otázka 1 z max. 20" },
  de: { html: "de", nav: "Neuer Beat", confirm: "Bestätigen und sperren", commands: "Befehle", qc: "QUALITÄTSKONTROLLE", copy: "Prompt kopieren", qn: "Frage 1 von max. 20" },
};
const ENGLISH_CHROME = ["Confirm and lock", "Skip question", "Blueprint review", "Single choice", "Recommended", "Commands", "Prompt Desk", "Copy prompt", "Production Identity", "Producer's Final Notes", "recommended.", "Previously locked", "Show different options"];
const leftovers = async () => { const body = (await page.locator("main").innerText()).replace(/Characters: [\d,]+ \/ 1,000/g, ""); return ENGLISH_CHROME.filter((w) => body.includes(w)); };
await page.goto(BASE);
await page.screenshot({ path: `${out}lang-en-start.png`, fullPage: true });
for (const [l, x] of Object.entries(LANGS)) {
  await page.goto(BASE);
  await page.getByTestId(`lang-${l}`).click();
  await page.waitForFunction((h) => document.documentElement.lang === h, x.html);
  (await page.getByTestId("nav-new-beat").textContent()) === x.nav ? ok(`${l}: header switched, <html lang="${x.html}">`) : fail(`${l}: header not translated`);
  await page.reload();
  await page.waitForFunction((h) => document.documentElement.lang === h, x.html).then(() => ok(`${l}: choice survives a reload`), () => fail(`${l}: choice lost on reload`));
  await page.getByTestId("start-blank").click();
  await page.waitForURL(/\/studio\/?\?id=/);
  await page.getByTestId("options").waitFor();
  const rail = (await page.getByRole("navigation").filter({ has: page.getByTestId("cmd-reset") }).innerText());
  const qcLabel = await page.getByTestId("cmd-quality-control").textContent();
  rail.toLowerCase().includes(x.commands.toLowerCase()) && qcLabel === x.qc ? ok(`${l}: command rail translated (test ids unchanged)`) : fail(`${l}: command rail not translated`);
  const lMains = await page.locator('[data-testid^="option-mg-"]').count();
  lMains === 30 ? ok(`${l}: Q1 lists all 30 main genres`) : fail(`${l}: Q1 lists ${lMains}`);
  const refreshText = await page.getByTestId("option-refresh").innerText();
  !/Show different options/.test(refreshText) ? ok(`${l}: refresh card “${refreshText.split("\n")[0]}”`) : fail(`${l}: refresh card in English`);
  const summary = (await page.getByTestId("option-mg-trap").getByTestId("option-summary").textContent()) ?? "";
  summary && summary !== enSummary && summary.split(/\s+/).length >= 20 ? ok(`${l}: plain-language card copy (${summary.split(/\s+/).length} words): “${summary.slice(0, 70)}…”`) : fail(`${l}: card copy missing or English`);
  const qn = await page.getByTestId("question-number").textContent();
  qn === x.qn ? ok(`${l}: “${qn}”`) : fail(`${l}: question number reads “${qn}”`);
  const confirmText = await page.getByTestId("confirm").textContent();
  confirmText === x.confirm ? ok(`${l}: “${confirmText}” button`) : fail(`${l}: confirm button reads “${confirmText}”`);
  await page.screenshot({ path: `${out}lang-${l}-q1.png`, fullPage: true });
  await page.getByTestId("option-mg-trap").click();
  await page.waitForTimeout(200);
  await page.getByTestId("confirm").click();
  await page.locator('[data-testid="bp-genre"][data-status="confirmed"]').waitFor().then(() => ok(`${l}: Confirm still locks the field`), () => fail(`${l}: Confirm did not lock`));
  const left1 = await leftovers();
  left1.length ? fail(`${l}: English left on the question screen: ${left1.join(", ")}`) : ok(`${l}: no English UI leftovers on the question screen`);
  // The delivered Blank Canvas session from above, shown in this language.
  await page.goto(studioUrl);
  await page.getByTestId("delivery").waitFor();
  const lText = await page.getByTestId("prompt-text").textContent();
  const lLabel = await page.getByTestId("char-count").textContent();
  lText === text ? ok(`${l}: SUNO prompt unchanged and English`) : fail(`${l}: prompt text changed`);
  lLabel === label && lLabel === `Characters: ${n} / 1,000` ? ok(`${l}: count label still “${lLabel}”`) : fail(`${l}: count label is “${lLabel}”`);
  (await page.getByTestId("copy").textContent()) === x.copy ? ok(`${l}: delivery chrome translated`) : fail(`${l}: copy button not translated`);
  const left2 = await leftovers();
  left2.length ? fail(`${l}: English left on the delivery screen: ${left2.join(", ")}`) : ok(`${l}: no English UI leftovers on the delivery screen`);
  await page.screenshot({ path: `${out}lang-${l}-delivery.png`, fullPage: true });
}
await page.goto(studioUrl);
await page.getByTestId("lang-en").click();
await page.waitForFunction(() => document.documentElement.lang === "en-GB");
await page.getByTestId("delivery").waitFor();
(await page.getByTestId("prompt-text").textContent()) === text ? ok("back to English: same prompt") : fail("prompt changed after switching back");
await page.screenshot({ path: `${out}lang-en-delivery.png`, fullPage: true });
await page.goto(BASE);
await page.getByTestId("start-blank").click();
await page.getByTestId("options").waitFor();
await page.screenshot({ path: `${out}lang-en-q1.png`, fullPage: true });

await randomiser();
await deleteFromList();
await browser.close();

/** RANDOMISER: the picker on the start page, one fresh beat per mode, and the rail panel inside a session. */
async function randomiser() {
  await page.goto(BASE);
  await page.getByTestId("lang-en").click();
  await page.getByTestId("start-randomiser").waitFor();
  await page.getByTestId("start-randomiser").scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}randomiser-picker-start.png` });
  for (const mode of ["perfect", "surprise", "chaos"]) {
    await page.goto(BASE);
    await page.getByTestId(`start-random-${mode}`).click();
    await page.waitForURL(/\/studio\/?\?id=/);
    await page.getByTestId("delivery").waitFor();
    const text = (await page.getByTestId("prompt-text").textContent()) ?? "";
    const label = await page.getByTestId("char-count").textContent();
    const n = Array.from(text.normalize("NFC").trim()).length;
    const msg = (await page.getByTestId("message").textContent()) ?? "";
    const name = `${mode[0].toUpperCase()}${mode.slice(1)}`;
    label === `Characters: ${n} / 1,000` && n <= 1000 ? ok(`Randomiser ${name}: “${label}”, ${msg.slice(0, 60)}…`) : fail(`Randomiser ${name}: label “${label}” for ${n}`);
    msg.startsWith(`Randomiser · ${name} (seed `) ? null : fail(`Randomiser ${name}: message “${msg}”`);
    (await page.getByTestId("question-counter").textContent()) === "0 / 20" ? null : fail(`Randomiser ${name}: questions were asked`);
    if (/weirdness|style influence|variety|\d+\s*%/i.test(text)) fail(`Randomiser ${name}: settings inside the prompt`);
    await page.screenshot({ path: `${out}randomiser-${mode}-result.png`, fullPage: true });
  }
  // Inside a session: Main Genre locked by hand, then RANDOMISER keeps it.
  await page.goto(BASE);
  await page.getByTestId("start-blank").click();
  await page.getByTestId("options").waitFor();
  await page.getByTestId("option-mg-jazz").click();
  await page.waitForFunction(() => !document.querySelector('[data-testid="confirm"]')?.disabled);
  await page.getByTestId("confirm").click();
  await page.waitForFunction(() => document.querySelector('[data-testid="question-number"]')?.textContent?.startsWith("Q2"));
  await page.getByTestId("cmd-randomiser").click();
  await page.getByTestId("randomiser-modes").waitFor();
  (await page.getByTestId("randomiser-kept").textContent())?.includes("1") ? ok("Randomiser panel: 1 locked decision kept") : fail("randomiser panel kept count");
  await page.screenshot({ path: `${out}randomiser-panel-session.png` });
  await page.getByTestId("randomise-perfect").click();
  await page.getByTestId("delivery").waitFor();
  (await page.locator('[data-testid="bp-genre"]').innerText()).includes("Jazz") ? ok("Randomiser in a session kept the locked Main Genre (Jazz)") : fail("locked genre not kept");
  const pairs = [["cs", "Dokonalý"], ["de", "Perfekt"]];
  for (const [l, word] of pairs) {
    await page.getByTestId(`lang-${l}`).click();
    await page.waitForFunction((h) => document.documentElement.lang === h, l);
    const label = await page.getByTestId("char-count").textContent();
    /^Characters: \d+ \/ 1,000$/.test(label) && (await page.getByTestId("message").textContent()).includes(word) ? ok(`${l}: randomiser message translated, count label unchanged`) : fail(`${l}: randomiser result not translated`);
  }
  for (const [l, word] of pairs) {
    await page.goto(BASE);
    await page.getByTestId(`lang-${l}`).click();
    await page.waitForFunction((h) => document.documentElement.lang === h, l);
    await page.getByTestId("start-randomiser").scrollIntoViewIfNeeded();
    (await page.getByTestId("start-random-perfect").textContent()).includes(word) ? ok(`${l}: randomiser picker translated`) : fail(`${l}: picker not translated`);
    await page.screenshot({ path: `${out}randomiser-picker-${l}.png` });
  }
  await page.getByTestId("lang-en").click();
}

/** Static only: a browser that ran the accounts build. Every project shows with no sign-in and can be deleted. */
async function legacyAccountsData() {
  const t = new Date().toISOString();
  const proj = (id, name, ownerId) => ({ id, name, tags: [], status: "Idea", notes: "", createdAt: t, updatedAt: t, sessionIds: [], ...(ownerId ? { ownerId } : {}) });
  await page.evaluate((db) => {
    localStorage.setItem("sonora:db:v1", JSON.stringify(db));
    localStorage.setItem("sonora:auth:v1", JSON.stringify({ userId: "usr_old_admin" }));
  }, {
    schemaVersion: 1,
    projects: [proj("prj_legacy_admin", "Old admin beat", "usr_old_admin"), proj("prj_legacy_user", "Old user beat", "usr_old_user")],
    sessions: [], versions: [],
    users: [{ id: "usr_old_admin", username: "old-admin", role: "admin", password: { algorithm: "PBKDF2-SHA-256", iterations: 1, salt: "AA==", hash: "AA==" }, createdAt: t, updatedAt: t }],
  });
  await page.goto(BASE);
  await page.getByTestId("start-blank").waitFor();
  const wall = (await page.getByText(/Create the admin account|Sign in to SONORA/).count()) + (await page.getByTestId("logout").count());
  wall ? fail("a setup/sign-in wall or sign-out is still shown") : ok("old account data: the studio opens with no setup or sign-in");
  await page.goto(at("projects"));
  await page.getByTestId("project-card").first().waitFor();
  const names = await page.getByTestId("project-name").allTextContents();
  names.includes("Old admin beat") && names.includes("Old user beat") ? ok(`projects owned by old accounts are all listed (${names.join(", ")})`) : fail(`old owned projects missing: ${names.join(", ")}`);
  const card = page.getByTestId("project-card").filter({ hasText: "Old user beat" });
  await card.getByTestId("delete-project").click();
  const q = await card.getByTestId("delete-project-confirm").innerText();
  /cannot be undone/.test(q) ? ok(`delete asks first: “${q.split("\n")[0]}”`) : fail("no delete confirmation");
  await card.getByTestId("delete-project-yes").click();
  await page.getByTestId("project-deleted").waitFor();
  await page.reload();
  await page.getByTestId("project-card").first().waitFor();
  const after = await page.getByTestId("project-name").allTextContents();
  !after.includes("Old user beat") && after.includes("Old admin beat") ? ok("the old user's project was deleted and stays deleted after a reload") : fail(`after delete: ${after.join(", ")}`);
  const left = await page.evaluate(() => ({ auth: localStorage.getItem("sonora:auth:v1"), db: JSON.parse(localStorage.getItem("sonora:db:v1")) }));
  !left.auth && !left.db.users && !left.db.projects.some((p) => "ownerId" in p) ? ok("leftover users, owners and sign-in marker were dropped") : fail("leftover account data still stored");
  await page.getByTestId("project-card").filter({ hasText: "Old admin beat" }).getByTestId("delete-project").click();
  await page.getByTestId("delete-project-yes").click();
  await page.getByTestId("project-deleted").waitFor();
  await page.goto(at("admin/"));
  await page.getByTestId("page-not-found").waitFor().then(() => ok("/admin/ is a plain 404 page, no admin console"), () => fail("/admin/ is not a 404"));
  await page.goto(BASE);
}

/** Both runtimes: create a project, delete it from the list (confirmation shown in EN/CS/DE). */
async function deleteFromList() {
  await page.goto(BASE);
  await page.getByTestId("lang-en").click();
  await page.getByTestId("start-input").fill("delete me e2e test beat");
  await page.getByTestId("start").click();
  await page.waitForURL(/\/studio\/?\?id=/);
  await page.goto(at("projects"));
  const card = page.getByTestId("project-card").filter({ hasText: "delete me e2e test beat" });
  await card.first().waitFor();
  const before = await page.getByTestId("project-card").count();
  for (const l of ["cs", "de", "en"]) {
    await page.getByTestId(`lang-${l}`).click();
    await page.waitForFunction((h) => document.documentElement.lang === h, l === "en" ? "en-GB" : l);
    await card.getByTestId("delete-project").click();
    await card.getByTestId("delete-project-confirm").waitFor();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}projects-${l}-delete.png`, fullPage: true });
    if (l !== "en") await card.getByTestId("delete-project-no").click();
  }
  await card.getByTestId("delete-project-yes").click();
  await page.getByTestId("project-deleted").waitFor();
  (await page.getByTestId("project-card").count()) === before - 1 && (await card.count()) === 0 ? ok(`project deleted from the list (${before} → ${before - 1})`) : fail("project not deleted from the list");
  await page.screenshot({ path: `${out}projects-en-after-delete.png`, fullPage: true });
}

console.log(process.exitCode ? "UI e2e failed." : "UI e2e passed. Screenshots in tests/e2e/output/.");
