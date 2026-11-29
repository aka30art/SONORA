#!/usr/bin/env node
/**
 * Scripted end-to-end sessions against a running SONORA server (default http://localhost:3000).
 *   pnpm dev   (in another terminal)
 *   pnpm e2e
 * 1. Blank Canvas → Q1 lists every main genre, Q2 the sub-genres of the locked main,
 *    "Show different options" refreshes without using a question → delivery A–E with a
 *    verified prompt in the 850–950 band.
 * 2. Reference-Led (song reference) → prompt contains no artist or song name.
 * 3. Prompt Refinement and Prompt Variations on the delivered prompt.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.SONORA_URL ?? "http://localhost:3000";
const out = new URL("../tests/e2e/output/", import.meta.url);
mkdirSync(out, { recursive: true });

let failures = 0;
const check = (cond, msg) => { console.log(`${cond ? "  ✓" : "  ✗"} ${msg}`); if (!cond) failures++; };
async function api(path, body) {
  const res = await fetch(`${BASE}${path}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {});
  const data = await res.json();
  if (!res.ok) throw new Error(`${path}: ${res.status} ${data.error}`);
  return data;
}
const cmd = (id, c) => api(`/api/sessions/${id}/commands`, c);
const count = (t) => Array.from(t.normalize("NFC").trim()).length;

function checkQuestion(q, seen) {
  const meaningful = q.options.filter((o) => o.kind === "option");
  const last = q.options[q.options.length - 1];
  check(meaningful.length >= 12, `Q${q.number} ${q.category}: ${meaningful.length} meaningful options (≥ 12)`);
  check(last.label === "Other — manual input", `Q${q.number}: “Other — manual input” is last`);
  check(!seen.has(q.category), `Q${q.number}: ${q.category} not asked before`);
  seen.add(q.category);
}

async function walk(view, pick) {
  const seen = new Set(view.session.openQuestion?.number > 1 ? ["genre"] : []);
  while (view.session.openQuestion) {
    const q = view.session.openQuestion;
    checkQuestion(q, seen);
    const max = q.selection.kind === "single" ? 1 : q.selection.max;
    let wanted = (pick[q.category] ?? []).filter((id) => view.session.openQuestion.options.some((o) => o.id === id));
    // A wanted option not on this page: ask for fresh options (does not use up a question).
    for (let r = 0; r < 4 && (pick[q.category] ?? []).length && wanted.length < pick[q.category].length; r++) {
      view = await cmd(view.session.id, { type: "REFRESH_OPTIONS", questionId: q.id });
      check(view.session.questionsAsked === q.number && view.session.openQuestion.id === q.id, `Q${q.number}: refresh keeps the same question and count`);
      wanted = pick[q.category].filter((id) => view.session.openQuestion.options.some((o) => o.id === id));
    }
    // Auto-pick the first two options, avoiding the known instrumental/topline contradiction.
    const ids = wanted.length ? wanted : q.options.filter((o) => o.kind === "option" && o.id !== "f-topline-space").slice(0, Math.min(2, max)).map((o) => o.id);
    view = await cmd(view.session.id, { type: "SELECT", questionId: q.id, optionIds: ids });
    check(view.session.fields[q.category].state === "pending", `Q${q.number}: selection is pending, not locked`);
    if (pick.__manual?.[q.category]) view = await cmd(view.session.id, { type: "MANUAL", category: q.category, questionId: q.id, text: pick.__manual[q.category], mode: "supplement" });
    view = await cmd(view.session.id, { type: "CONFIRM" });
    check(view.session.fields[q.category].state === "locked", `Q${q.number}: locked after Confirm`);
  }
  check(view.session.questionsAsked <= 20, `questions asked: ${view.session.questionsAsked} (≤ 20)`);
  view.__seen = seen;
  return view;
}

const TRAP = {
  genre: ["mg-trap"], subgenre: ["g-dark-trap", "sg-cinematic-trap"], tempo: ["t-142-halftime"], instrumentation: ["i-felt-piano", "i-analogue-pads"],
  drums: ["d-punchy-kick-clap", "d-rolling-hats", "d-rimshot-shaker"], melodicIdentity: ["m-bell-motif"], bass: ["b-long-808", "b-saturated-sub"],
  atmosphere: ["a-nocturnal", "a-melancholic"], arrangement: ["ar-atmos-intro", "ar-drums-hook", "ar-mid-breakdown"], soundDesign: ["s-vinyl", "s-risers", "s-tape-stop"],
  harmony: ["h-aeolian"], productionAesthetic: ["p-warm-tape"], melodicArrangement: ["ma-counter-piano"], mixing: ["x-clean-transients", "x-wide-top"],
  energy: ["e-peak-release"], finalDirection: ["f-instrumental-only"],
};

function checkDelivery(view, label) {
  const d = view.lastDelivery;
  check(!!d, `${label}: delivery present`);
  check(JSON.stringify(d.order) === JSON.stringify(["A", "B", "C", "D", "E"]), `${label}: sections A–E in order`);
  const n = count(d.C.text);
  check(n === d.C.verification.count, `${label}: verifier count ${d.C.verification.count} matches exact text (${n})`);
  check(d.C.countLabel === `Characters: ${n} / 1,000`, `${label}: label “${d.C.countLabel}”`);
  check(n <= 1000 && d.C.copyEnabled, `${label}: within 1,000 and copy enabled`);
  check(!/weirdness|style influence|variety|\d+\s*%/i.test(d.C.text), `${label}: no settings inside the prompt text`);
  check(d.D.settings.length === 3 && d.D.settings[2].label.includes("if available"), `${label}: Weirdness / Style Influence / Variety (if available)`);
  return n;
}

console.log(`SONORA e2e against ${BASE}`);
console.log("\n1. Blank Canvas session");
let blank = await api("/api/sessions", { text: "", mode: "blank_canvas", projectName: "E2E — Blank Canvas trap" });
check(blank.session.startingMode === "blank_canvas", "mode: Blank Canvas");
check(blank.session.openQuestion?.category === "genre", "first question is the main genre question");
check(blank.blueprint.length === 0, "nothing assumed: blueprint empty");
const mains = blank.session.openQuestion.options.filter((o) => o.kind === "option");
check(mains.length === 30 && mains.every((o) => o.id.startsWith("mg-")), `Q1 lists all ${mains.length} main genres`);
{
  const q1 = blank.session.openQuestion;
  const r = await cmd(blank.session.id, { type: "REFRESH_OPTIONS", questionId: q1.id });
  const q = r.session.openQuestion;
  check(q.id === q1.id && r.session.questionsAsked === 1, "Q1 refresh: same question, question count unchanged");
  check(q.options.map((o) => o.id).join() !== q1.options.map((o) => o.id).join() && q.options.at(-1).kind === "manual", "Q1 refresh: new order, Other still last");
  blank = await cmd(blank.session.id, { type: "SELECT", questionId: q.id, optionIds: ["mg-trap"] });
  blank = await cmd(blank.session.id, { type: "CONFIRM" });
  const q2 = blank.session.openQuestion;
  check(q2?.category === "subgenre", "Q2 is the sub-genre question");
  const subs = q2.options.filter((o) => o.kind === "option");
  console.log(`  Trap sub page: ${subs.map((o) => o.id).join(", ")}`);
  check(subs.length >= 12, `Q2 shows ${subs.length} Trap sub-genres`);
  const r2 = await cmd(blank.session.id, { type: "REFRESH_OPTIONS", questionId: q2.id });
  const fresh = r2.session.openQuestion.options.filter((o) => o.kind === "option").map((o) => o.id);
  check(fresh.some((id) => !subs.some((o) => o.id === id)), `Q2 refresh shows sub-genres not seen before (${fresh.filter((id) => !subs.some((o) => o.id === id)).length} new)`);
  check(r2.session.questionsAsked === 2, "Q2 refresh did not use a question");
  blank = r2;
}
blank = await walk(blank, TRAP);
check(blank.plan.max === 20, `question cap is ${blank.plan.max}`);
check(blank.session.questionsAsked === 16 && blank.__seen.size === 16, `full walk asked ${blank.session.questionsAsked} questions, all 16 categories (beyond question 15)`);
check(blank.session.questionLog.at(-1)?.category === "finalDirection", "Final Direction was the last question");
blank = await cmd(blank.session.id, { type: "SUNO_PROMPT" });
const n1 = checkDelivery(blank, "Blank");
check(n1 >= 850 && n1 <= 950, `Blank: ${n1} characters is inside the 850–950 band`);
const copy = await api(`/api/versions/${blank.lastDelivery.versionId}/copy`, {});
check(copy.copyHistory.length === 1, "copy recorded in history");
writeFileSync(new URL("blank-delivery.json", out), JSON.stringify(blank.lastDelivery, null, 2));
console.log(`\n  Prompt (${blank.lastDelivery.C.countLabel}):\n  ${blank.lastDelivery.C.text}\n`);

console.log("3. Refinement and variations on the blank-canvas prompt");
const v1 = blank.lastDelivery.versionId;
let ref1 = await cmd(blank.session.id, { type: "PROMPT_REFINEMENT", parentVersionId: v1, symptoms: ["weak-drums"] });
const lockedOthers = Object.values(ref1.session.fields).filter((f) => f.state === "locked").length;
const lockedBefore = Object.values(blank.session.fields).filter((f) => f.state === "locked").length;
check(lockedOthers === lockedBefore - 2, `refinement reopened drums + tempo only; ${lockedOthers} other locks preserved`);
ref1 = await cmd(blank.session.id, { type: "ACCEPT_RECOMMENDATIONS", categories: ["drums", "tempo"] });
ref1 = await cmd(blank.session.id, { type: "SUNO_PROMPT" });
const v2 = ref1.versions.find((v) => v.id === ref1.lastDelivery.versionId);
check(v2.kind === "refinement" && v2.parentVersionId === v1, `v${v2.number} is a refinement of v1 (${v2.countLabel})`);
const vars = await cmd(blank.session.id, { type: "PROMPT_VARIATIONS", parentVersionId: v2.id, categories: ["atmosphere", "soundDesign"], count: 3 });
check(vars.variations.length === 3 && vars.variations.every((v) => v.withinLimit), "3 verified sibling variations");

console.log("\n2. Reference-Led session (song reference)");
let ref = await api("/api/sessions", { text: "Travis Scott — MY EYES", projectName: "E2E — Reference-Led" });
check(ref.session.startingMode === "reference_led", "mode: Reference-Led (auto)");
check(ref.session.openQuestion === null, "reference analysed before any question");
check(Object.values(ref.session.fields).every((f) => f.state !== "locked"), "initial direction is recommendations only");
check(ref.session.fields.arrangement.recommendation?.value.selections[0].optionId === "ar-beat-switch", "song-level trait (beat switch) used");
ref = await cmd(ref.session.id, { type: "ACCEPT_RECOMMENDATIONS", categories: "all" });
check(ref.session.openQuestion && !["genre", "subgenre"].includes(ref.session.openQuestion.category), `first question refines (${ref.session.openQuestion?.category}), not genre`);
ref = await walk(ref, { __manual: { melodicIdentity: "like Travis Scott on MY EYES", instrumentation: "La Flame style keys" } });
ref = await cmd(ref.session.id, { type: "SUNO_PROMPT" });
checkDelivery(ref, "Reference");
check(!/travis|scott|my eyes|la flame/i.test(ref.lastDelivery.C.text), "Reference: no artist or song name in the prompt");
writeFileSync(new URL("reference-delivery.json", out), JSON.stringify(ref.lastDelivery, null, 2));
console.log(`\n  Prompt (${ref.lastDelivery.C.countLabel}):\n  ${ref.lastDelivery.C.text}\n`);

console.log("\n4. Randomiser: a fresh beat per mode");
for (const mode of ["perfect", "surprise", "chaos"]) {
  for (const seed of [11, 222, 3333]) {
    const r = await api("/api/sessions", { randomise: { mode, seed } });
    check(r.session.questionsAsked === 0 && r.session.phase === "delivered", `${mode} ${seed}: no questions, delivered`);
    const n = checkDelivery(r, `${mode} ${seed}`);
    check(r.message.startsWith(`Randomiser · ${mode[0].toUpperCase()}${mode.slice(1)} (seed ${seed})`), `${mode} ${seed}: “${r.message.slice(0, 80)}…”`);
    if (mode !== "chaos") check(n >= 850 && n <= 950, `${mode} ${seed}: ${n} characters in the 850–950 band`);
    if (seed === 11) { console.log(`  ${mode} prompt (${r.lastDelivery.C.countLabel}): ${r.lastDelivery.C.text}`); writeFileSync(new URL(`randomiser-${mode}.json`, out), JSON.stringify({ message: r.message, delivery: r.lastDelivery }, null, 2)); }
  }
}

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll e2e checks passed.");
process.exit(failures ? 1 : 0);
