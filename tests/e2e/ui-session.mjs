#!/usr/bin/env node
/**
 * Browser walk-through of the real UI: Blank Canvas to a delivered prompt, then a Reference-Led start
 * to a delivered prompt. Works against either runtime:
 *   pnpm e2e:ui                                            # dev server, http://localhost:3000
 *   SONORA_URL=http://localhost:4000/SONORA/ pnpm e2e:ui   # static export (pnpm --filter @sonora/web serve:static)
 *   SONORA_URL=https://aka30art.github.io/SONORA/ pnpm e2e:ui   # live GitHub Pages
 * Uses playwright-core with a locally installed Chrome/Chromium (CHROME_PATH, default /usr/bin/google-chrome).
 * Screenshots are written to tests/e2e/output/.
 * The last part switches the UI to Czech and German and checks that the SUNO prompt stays English.
 * On the static build (browser accounts) it first runs the one-time admin setup, sign-in, administration
 * (add / edit / remove a user) and project deletion. Passwords are random per run and never printed.
 */
import { mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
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
if (isStatic) await accounts();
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
const enSummary = (await page.getByTestId("option-g-dark-trap").getByTestId("option-summary").textContent()) ?? "";
const enWords = enSummary.trim().split(/\s+/).length;
enWords >= 25 && enWords <= 45 ? ok(`EN card explanation is ${enWords} words`) : fail(`EN card explanation has ${enWords} words`);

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

// Language switch: EN / CS / DE. The interface changes; the SUNO prompt and its count label do not.
const LANGS = {
  cs: { html: "cs", nav: "Nový beat", confirm: "Potvrdit a zamknout", commands: "Příkazy", qc: "KONTROLA KVALITY", copy: "Kopírovat prompt" },
  de: { html: "de", nav: "Neuer Beat", confirm: "Bestätigen und sperren", commands: "Befehle", qc: "QUALITÄTSKONTROLLE", copy: "Prompt kopieren" },
};
const ENGLISH_CHROME = ["Confirm and lock", "Skip question", "Blueprint review", "Single choice", "Recommended", "Commands", "Prompt Desk", "Copy prompt", "Production Identity", "Producer's Final Notes", "recommended.", "Previously locked"];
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
  const summary = (await page.getByTestId("option-g-dark-trap").getByTestId("option-summary").textContent()) ?? "";
  summary && summary !== enSummary && summary.split(/\s+/).length >= 20 ? ok(`${l}: plain-language card copy (${summary.split(/\s+/).length} words): “${summary.slice(0, 70)}…”`) : fail(`${l}: card copy missing or English`);
  const confirmText = await page.getByTestId("confirm").textContent();
  confirmText === x.confirm ? ok(`${l}: “${confirmText}” button`) : fail(`${l}: confirm button reads “${confirmText}”`);
  await page.screenshot({ path: `${out}lang-${l}-q1.png`, fullPage: true });
  await page.getByTestId("option-g-dark-trap").click();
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

await browser.close();

/** Static build only: setup → sign-in → admin adds a user → user creates and deletes a project → admin edits and removes the user. */
async function accounts() {
  const pw = () => `e2e-${randomBytes(9).toString("base64url")}`; // random per run, never logged
  const admin = { name: "sonora-admin", pw: pw() };
  const user = { name: "e2e-user", pw: pw() };
  const renamed = { name: "e2e-user-renamed", pw: pw() };
  const signIn = async (who) => {
    await page.getByTestId("login-screen").waitFor();
    await page.getByTestId("login-username").fill(who.name);
    await page.getByTestId("login-password").fill(who.pw);
    await page.getByTestId("login-submit").click();
    await page.getByTestId("signed-in-user").waitFor();
  };
  const signOut = async () => { await page.getByTestId("logout").click(); await page.getByTestId("login-screen").waitFor(); };
  const shotLangs = async (name) => {
    const titles = {};
    for (const l of ["cs", "de", "en"]) {
      await page.getByTestId(`lang-${l}`).click();
      await page.waitForFunction((h) => document.documentElement.lang === h, l === "en" ? "en-GB" : l);
      titles[l] = (await page.locator("main h1, main h2").first().textContent())?.trim();
      await page.waitForTimeout(300); // let the language buttons finish their colour transition
      await page.screenshot({ path: `${out}auth-${l}-${name}.png`, fullPage: true });
    }
    new Set(Object.values(titles)).size === 3 ? ok(`${name}: EN/CS/DE switch works (${Object.values(titles).join(" / ")})`) : fail(`${name}: language switch did not change the title`);
  };

  // 1. One-time setup: nothing else is reachable while no account exists.
  await page.getByTestId("setup-screen").waitFor().then(() => ok("empty browser shows only the admin setup"), () => fail("setup screen missing"));
  (await page.getByTestId("nav-projects").count()) ? fail("studio navigation visible before setup") : ok("no studio navigation before setup");
  await page.goto(at("projects"));
  await page.getByTestId("setup-screen").waitFor().then(() => ok("/projects also shows the setup"), () => fail("/projects reachable before setup"));
  await shotLangs("setup");
  await page.getByTestId("setup-username").fill(admin.name);
  await page.getByTestId("setup-password").fill(admin.pw);
  await page.getByTestId("setup-confirm").fill(`${admin.pw}x`);
  await page.getByTestId("setup-submit").click();
  (await page.getByTestId("auth-error").textContent()) === "The passwords do not match." ? ok("setup rejects a mismatched confirmation") : fail("mismatch not reported");
  await page.getByTestId("setup-confirm").fill(admin.pw);
  await page.getByTestId("setup-submit").click();
  await page.getByTestId("signed-in-user").waitFor();
  ok("admin created and signed in");
  const stored = await page.evaluate(() => Object.values(localStorage).join("\n"));
  stored.includes(admin.pw) ? fail("password found in localStorage") : ok("password not stored in localStorage (salt + PBKDF2 hash only)");
  await page.reload();
  await page.getByTestId("signed-in-user").waitFor().then(() => ok("still signed in after a reload"), () => fail("signed out by a reload"));

  // 2. Sign-in screen: wrong password fails, right one works.
  await signOut();
  ok("logout shows the sign-in screen");
  await page.getByTestId("login-username").fill(admin.name);
  await page.getByTestId("login-password").fill("definitely-wrong");
  await page.getByTestId("login-submit").click();
  (await page.getByTestId("auth-error").textContent()) === "Wrong username or password." ? ok("wrong password rejected") : fail("wrong password not rejected");
  await shotLangs("login");
  await signIn(admin);
  ok("admin signed in");

  // 3. Administration: add a user.
  await page.getByTestId("nav-admin").click();
  await page.waitForURL(/\/admin\/?$/);
  await page.getByTestId("admin").waitFor();
  (await page.getByTestId("last-admin").count()) ? ok("the only admin has no Remove button") : fail("last admin can be removed");
  await page.getByTestId("add-username").fill(user.name);
  await page.getByTestId("add-password").fill(user.pw);
  await page.getByTestId("add-user").click();
  await page.getByTestId(`user-${user.name}`).waitFor().then(() => ok(`admin added “${user.name}” (role: user)`), () => fail("user not added"));
  await shotLangs("admin");
  await signOut();

  // 4. The user: no admin, own project, delete it.
  await signIn(user);
  (await page.getByTestId("nav-admin").count()) ? fail("regular user sees Administration") : ok("regular user has no Administration link");
  await page.goto(at("admin"));
  await page.getByTestId("admin-denied").waitFor().then(() => ok("regular user opening /admin/ is refused"), () => fail("regular user reached administration"));
  await page.goto(at("projects"));
  await page.getByText("No projects yet.").waitFor().then(() => ok("user sees none of the admin's projects"), () => fail("user sees other projects"));
  await page.goto(BASE);
  await page.getByTestId("start-blank").click();
  await page.waitForURL(/\/studio\/?\?id=/);
  await page.getByTestId("options").waitFor();
  await page.goto(at("projects"));
  await page.getByTestId("project-card").first().waitFor();
  ok(`user created a project (${await page.getByTestId("project-card").count()} card)`);
  await page.getByTestId("delete-project").first().click();
  const question = await page.getByTestId("delete-project-confirm").innerText();
  /cannot be undone/.test(question) ? ok(`delete asks first: “${question.split("\n")[0]}”`) : fail("no delete confirmation");
  await page.screenshot({ path: `${out}auth-en-delete-confirm.png`, fullPage: true });
  await page.getByTestId("delete-project-yes").click();
  await page.getByTestId("project-deleted").waitFor();
  (await page.getByTestId("project-card").count()) === 0 ? ok("project deleted") : fail("project still listed");
  await page.reload();
  await page.getByText("No projects yet.").waitFor().then(() => ok("deletion survives a reload"), () => fail("deleted project came back"));
  await page.goto(BASE);
  await page.getByTestId("start-blank").click(); // a second project, removed with the user below
  await page.waitForURL(/\/studio\/?\?id=/);
  await page.getByTestId("options").waitFor();
  await signOut();

  // 5. Admin edits (rename + new password) and removes the user.
  await signIn(admin);
  await page.goto(at("admin"));
  await page.getByTestId(`user-${user.name}`).getByTestId("edit-user").click();
  await page.getByTestId("edit-username").fill(renamed.name);
  await page.getByTestId("edit-password").fill(renamed.pw);
  await page.getByTestId("save-user").click();
  await page.getByTestId(`user-${renamed.name}`).waitFor().then(() => ok("admin renamed the user and set a new password"), () => fail("edit failed"));
  await signOut();
  await page.getByTestId("login-username").fill(user.name);
  await page.getByTestId("login-password").fill(user.pw);
  await page.getByTestId("login-submit").click();
  await page.getByTestId("auth-error").waitFor().then(() => ok("old name/password no longer work"), () => fail("old credentials still work"));
  await signIn(renamed);
  ok("new name/password work");
  await signOut();
  await signIn(admin);
  await page.goto(at("admin"));
  await page.getByTestId(`user-${renamed.name}`).getByTestId("remove-user").click();
  const removeQ = await page.getByTestId("remove-user-confirm").innerText();
  /projects/.test(removeQ) ? ok(`remove asks first and mentions projects: “${removeQ.split("\n")[0]}”`) : fail("remove confirmation does not mention projects");
  await page.screenshot({ path: `${out}auth-en-remove-confirm.png`, fullPage: true });
  await page.getByTestId("remove-user-yes").click();
  await page.getByTestId("admin-message").waitFor();
  (await page.getByTestId(`user-${renamed.name}`).count()) === 0 ? ok("user removed") : fail("user still listed");
  const db = await page.evaluate(() => JSON.parse(localStorage.getItem("sonora:db:v1") ?? "{}"));
  const orphans = (db.projects ?? []).filter((p) => p.ownerId !== db.users?.[0]?.id).length;
  orphans === 0 ? ok("the removed user's projects were deleted with the account") : fail(`${orphans} project(s) left from the removed user`);
  await page.goto(BASE);
  await page.getByTestId("start-blank").waitFor();
}

console.log(process.exitCode ? "UI e2e failed." : "UI e2e passed. Screenshots in tests/e2e/output/.");
