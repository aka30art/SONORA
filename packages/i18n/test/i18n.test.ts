import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_IDS, MANUAL_OPTION_ID, MANUAL_OPTION_LABEL, SECTION_TITLES, RuleViolation, type PromptVersion } from "@sonora/blueprint";
import { CATALOGUE, conflictsWithin } from "@sonora/question-engine";
import { SYMPTOMS, dispatch, newSession, type Command, type Env, type StudioSession } from "@sonora/studio-engine";
import { blueprintView } from "@sonora/prompt-compiler";
import {
  CATEGORY_COPY, LOCALES, OPTION_COPY, OPTION_USE, PLURALS, SECTION_COPY, SYMPTOM_COPY, UI,
  KEEP_ENGLISH, DE_KEEP_CAPITALISED, DE_LOWERCASE_FIRST, detectLocale, fieldText, isTranslatable, localiseLabelList, optionSummary, plural, productionIdentity,
  settingLabel, translateMessage, ui, type Tri,
} from "../src";
import { SAME_LABELS_C } from "../src/options-c";

/** Strings allowed to read the same in another language: genuine internationalisms only. */
const SAME_OK = new Set([
  // Genre and instrument names used unchanged in Czech/German music writing.
  "Rage / hyper trap", "UK / NY drill", "Boom-bap hip-hop", "Lo-fi hip-hop", "Alternative R&B", "Afro-fusion",
  "Amapiano", "Deep house", "Drum & bass / jungle", "Synthwave", "Ambient / downtempo", "Kalimba",
  // Main genres, sub-genres and instruments from the extended catalogue whose names are used as-is.
  ...SAME_LABELS_C,
]);
const differs = (t: Tri, where: string) => {
  for (const l of ["cs", "de"] as const) {
    if (t[l] === t.en && !SAME_OK.has(t.en)) throw new Error(`${where}: ${l} equals English (“${t.en}”)`);
  }
};
const nonEmpty = (t: Tri, where: string) => { for (const l of LOCALES) expect(t[l]?.trim(), `${where}.${l}`).toBeTruthy(); };
const MEANINGS = CATEGORY_IDS.flatMap((c) => CATALOGUE[c].map((o) => o.meaning.replace(/\.$/, ""))).filter((x) => x.length > 10);
const words = (s: string) => s.trim().split(/\s+/).length;

describe("option copy", () => {
  const all = CATEGORY_IDS.flatMap((c) => CATALOGUE[c].map((o) => ({ c, o })));
  it("covers every catalogue option and the manual option, English matching the engine", () => {
    for (const { o } of all) {
      const copy = OPTION_COPY[o.id];
      expect(copy, o.id).toBeTruthy();
      expect(copy!.label.en, o.id).toBe(o.label);
      expect(OPTION_USE[o.id], o.id).toBeTruthy();
    }
    expect(OPTION_COPY[MANUAL_OPTION_ID]!.label.en).toBe(MANUAL_OPTION_LABEL);
    expect(Object.keys(OPTION_COPY).sort()).toEqual([...all.map((x) => x.o.id), MANUAL_OPTION_ID].sort());
    expect(Object.keys(OPTION_USE).sort()).toEqual(Object.keys(OPTION_COPY).sort());
  });
  it("has complete, distinct CS and DE copy", () => {
    for (const [id, c] of Object.entries(OPTION_COPY)) {
      nonEmpty(c.label, `${id}.label`); nonEmpty(c.summary, `${id}.summary`); nonEmpty(OPTION_USE[id]!, `${id}.use`);
      differs(c.label, `${id}.label`); differs(c.summary, `${id}.summary`); differs(OPTION_USE[id]!, `${id}.use`);
    }
  });
  it("keeps the card explanation beginner-sized: 25–45 words in English, comparable in CS/DE", () => {
    for (const id of Object.keys(OPTION_COPY)) {
      const en = words(optionSummary(id, "", "en"));
      expect(en, id).toBeGreaterThanOrEqual(25);
      expect(en, id).toBeLessThanOrEqual(45);
      for (const l of ["cs", "de"] as const) {
        const n = words(optionSummary(id, "", l));
        expect(n / en, `${id}.${l} length ratio`).toBeGreaterThan(0.6);
        expect(n / en, `${id}.${l} length ratio`).toBeLessThan(1.6);
      }
    }
  });
  it("translates the demonstrates phrase of every track example", () => {
    for (const { o } of all.filter((x) => x.o.example)) {
      const d = OPTION_COPY[o.id]!.demonstrates;
      expect(d, o.id).toBeTruthy();
      nonEmpty(d!, `${o.id}.demonstrates`); differs(d!, `${o.id}.demonstrates`);
    }
  });
  it("uses Czech/German quotation marks („…“), never straight or English closing quotes", () => {
    for (const [id, c] of Object.entries(OPTION_COPY)) {
      for (const l of ["cs", "de"] as const) {
        const text = [c.label[l], c.summary[l], c.demonstrates?.[l] ?? "", OPTION_USE[id]![l]].join(" ");
        expect(text, `${id}.${l}`).not.toMatch(/["”]/);
        expect(text.split("„").length, `${id}.${l} quote pairs`).toBe(text.split("“").length);
      }
    }
  });
});

describe("categories, sections, symptoms", () => {
  it("mirror the English engine copy and are fully translated", () => {
    for (const c of CATEGORY_IDS) {
      const k = CATEGORY_COPY[c];
      expect(k.title.en).toBe(CATEGORIES[c].title);
      expect(k.question.en).toBe(CATEGORIES[c].question);
      expect(k.referenceQuestion.en).toBe(CATEGORIES[c].referenceQuestion);
      for (const t of [k.title, k.question, k.referenceQuestion]) { nonEmpty(t, c); differs(t, c); }
    }
    for (const [id, t] of Object.entries(SECTION_COPY)) {
      expect(t.en).toBe(SECTION_TITLES[id as keyof typeof SECTION_TITLES]);
      nonEmpty(t, id);
    }
    expect(Object.keys(SYMPTOM_COPY).sort()).toEqual(SYMPTOMS.map((s) => s.id).sort());
    for (const s of SYMPTOMS) {
      expect(SYMPTOM_COPY[s.id]!.label.en).toBe(s.label);
      expect(SYMPTOM_COPY[s.id]!.explanation.en).toBe(s.explanation);
      differs(SYMPTOM_COPY[s.id]!.label, s.id); differs(SYMPTOM_COPY[s.id]!.explanation, s.id);
    }
  });
});

describe("UI dictionary", () => {
  const UI_SAME_OK = new Set(["project.eyebrow", "rnd.chaos"]); // "Projekt" is CS/DE, differs from EN already; "Chaos" is the word in CS and DE
  it("has every key in every language, with the same placeholders", () => {
    for (const [k, t] of Object.entries(UI)) {
      nonEmpty(t, k);
      if (!UI_SAME_OK.has(k)) differs(t, k);
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(ph(t.cs), k).toBe(ph(t.en));
      expect(ph(t.de), k).toBe(ph(t.en));
    }
    for (const [k, p] of Object.entries(PLURALS)) {
      expect(p.en).toHaveLength(2); expect(p.de).toHaveLength(2); expect(p.cs).toHaveLength(3);
      for (const f of [...p.en, ...p.cs, ...p.de]) expect(f, k).toContain("{n}");
    }
  });
  it("keeps command labels short enough for the 200px rail", () => {
    for (const k of Object.keys(UI).filter((x) => x.startsWith("cmd."))) {
      for (const l of LOCALES) expect(UI[k as keyof typeof UI][l].length, `${k}.${l}`).toBeLessThanOrEqual(19);
    }
  });
  it("interpolates and pluralises (Czech has three forms)", () => {
    expect(ui("q.number", "de", { n: 3 })).toBe("Frage 3 von max. 20");
    expect(plural("projects.versionCount", 1, "cs")).toBe("1 verze");
    expect(plural("projects.versionCount", 3, "cs")).toBe("3 verze");
    expect(plural("projects.versionCount", 5, "cs")).toBe("5 verzí");
    expect(plural("qc.errors", 2, "de")).toBe("2 blockierende Probleme");
    expect(plural("ref.keep", 1, "en")).toBe("Keep 1 trait and continue");
  });
  it("detects the locale: stored choice, then cs/de browser language, else English", () => {
    expect(detectLocale("de", ["cs-CZ"])).toBe("de");
    expect(detectLocale(null, ["cs-CZ", "en"])).toBe("cs");
    expect(detectLocale(null, ["de-AT"])).toBe("de");
    expect(detectLocale(null, ["fr-FR"])).toBe("en");
    expect(detectLocale("xx", [])).toBe("en");
  });
});

/* ---------- Engine text coverage: drive real sessions and translate everything shown ---------- */
function env(): Env {
  let n = 0; let t = Date.parse("2026-11-29T09:00:00.000Z");
  return { now: () => new Date((t += 1000)).toISOString(), id: (p) => `${p}_${(n++).toString().padStart(4, "0")}` };
}
const seen = new Set<string>();
const labels = new Set<string>();
function collect(s: StudioSession, r?: { message?: string; qc?: { issues: { message: string; fix?: string }[] }; delivery?: unknown }) {
  if (r?.message) seen.add(r.message);
  const st = s.state;
  if (st.openQuestion) seen.add(st.openQuestion.reason);
  for (const o of st.openQuestion?.options ?? []) if (o.recommendationReason) seen.add(o.recommendationReason);
  for (const c of CATEGORY_IDS) { const rec = st.fields[c].recommendation; if (rec) seen.add(rec.reason); }
  for (const sec of blueprintView(st)) for (const i of [...sec.confirmed, ...sec.recommended]) if (i.source) seen.add(i.source);
  for (const i of r?.qc?.issues ?? []) { seen.add(i.message); if (i.fix) seen.add(i.fix); }
  const d = r?.delivery as undefined | { D: { note: string; settings: { reason: string }[] }; E: { notes: string[] }; qc: { issues: { message: string; fix?: string }[] } };
  if (d) {
    seen.add(d.D.note); d.D.settings.forEach((x) => seen.add(x.reason)); d.E.notes.forEach((x) => seen.add(x));
    d.qc.issues.forEach((i) => { seen.add(i.message); if (i.fix) seen.add(i.fix); });
  }
}
function run(s: StudioSession, cmd: Command, e: Env) {
  try { const r = dispatch(s, cmd, e); collect(r.session, r); return r; }
  catch (err) { if (err instanceof RuleViolation) { seen.add(err.message.replace(/^\[[a-z0-9-]+\] /, "")); return null; } throw err; }
}
function answerAll(s: StudioSession, e: Env, pick = 2) {
  let cur = s;
  for (let i = 0; i < 20 && cur.state.openQuestion; i++) {
    const q = cur.state.openQuestion!;
    const max = q.selection.kind === "single" ? 1 : q.selection.max;
    const ids = q.options.filter((o) => o.kind === "option").reduce<string[]>((acc, o) => (acc.length < Math.min(pick, max) && !conflictsWithin([...acc, o.id]).length ? [...acc, o.id] : acc), []);
    cur = run(cur, { type: "SELECT", questionId: q.id, optionIds: ids }, e)!.session;
    cur = run(cur, { type: "CONFIRM" }, e)!.session;
    const next = run(cur, { type: "NEXT_QUESTION" }, e); if (next) cur = next.session;
  }
  return cur;
}

describe("engine text is translated at display time, never in the engine", () => {
  it("covers every message, reason, QC issue, note and error produced by full sessions", () => {
    const inputs = ["", "Travis Scott — MY EYES", "Future — Mask Off; Joji — SLOW DANCING IN THE DARK", "Unknown Artist — Unknown Song", "lo-fi hip-hop, Rhodes, 84 bpm, vinyl crackle"];
    for (const input of inputs) {
      const e = env();
      let r = run(newSession(), { type: "NEW_BEAT", projectId: "prj", input }, e)!;
      let s = r.session;
      for (const c of ["CONFIRM", "CHANGE", "SKIP", "CONFIRM_MAPPING"] as const) run(newSession(), { type: c } as Command, e);
      run(s, { type: "REFERENCE_MODE", input: "zzzz" }, e);
      run(s, { type: "PRODUCER_MODE", enabled: true, scope: "session" }, e);
      s = run(s, { type: "ACCEPT_RECOMMENDATIONS", categories: "all" }, e)?.session ?? s;
      const opened = run(s, { type: "NEXT_QUESTION" }, e); if (opened) s = opened.session;
      run(s, { type: "NEXT_QUESTION" }, e);
      run(s, { type: "REFRESH_OPTIONS", questionId: "nope" }, e);
      for (let k = 0, rs = s; k < 4; k++) { const rr = run(rs, { type: "REFRESH_OPTIONS" }, e); if (!rr) break; rs = rr.session; }
      run(s, { type: "SUNO_PROMPT" }, e);
      run(s, { type: "DIRECT", text: "144 bpm, sliding 808s, no vocals, purple elephants" }, e);
      const d = run(s, { type: "DIRECT", text: "144 bpm, sliding 808s" }, e); if (d) { run(d.session, { type: "CONFIRM_MAPPING" }, e); run(d.session, { type: "REJECT_MAPPING" }, e); }
      run(s, { type: "DIRECT", text: "nothing useful here" }, e);
      if (s.state.openQuestion) run(s, { type: "SELECT", questionId: s.state.openQuestion.id, optionIds: s.state.openQuestion.options.filter((o) => o.kind === "option").slice(0, 6).map((o) => o.id) }, e);
      s = answerAll(s, e, input ? 1 : 2);
      run(s, { type: "QUALITY_CONTROL" }, e);
      run(s, { type: "MANUAL_MODE", enabled: true }, e); run(s, { type: "MANUAL_MODE", enabled: false }, e);
      run(s, { type: "PRODUCER_MODE", enabled: false }, e);
      run(s, { type: "MANUAL", category: "genre", text: "piano melody" }, e);
      run(s, { type: "UNLOCK", category: "genre" }, e);
      run(s, { type: "REFERENCE_MODE", input: "Travis Scott — MY EYES" }, e);
      const del = run(s, { type: "SUNO_PROMPT" }, e);
      if (del?.versions?.[0]) {
        const v = del.versions[0] as PromptVersion;
        run(del.session, { type: "PROMPT_REFINEMENT", parent: v, symptoms: [] }, e);
        const rf = run(del.session, { type: "PROMPT_REFINEMENT", parent: v, symptoms: SYMPTOMS.map((x) => x.id) }, e);
        if (rf) { const fixed = answerAll(rf.session, e); run(fixed, { type: "QUALITY_CONTROL" }, e); run(fixed, { type: "SUNO_PROMPT", versionNumber: 2 }, e); }
        run(del.session, { type: "PROMPT_VARIATIONS", parent: v, categories: [], count: 3, startNumber: 3 }, e);
        const vr = run(del.session, { type: "PROMPT_VARIATIONS", parent: v, categories: ["drums", "harmony", "atmosphere"], count: 4, startNumber: 3 }, e);
        for (const x of vr?.versions ?? []) labels.add(x.variation!.title);
        if (vr?.versions?.[0]) run(del.session, { type: "PROMOTE_VARIATION", variation: vr.versions[0] }, e);
        run(del.session, { type: "UNLOCK", category: "drums" }, e);
      }
      // RANDOMISER on this session (keeps locks) and on fresh beats, every mode, several seeds.
      for (const mode of ["perfect", "surprise", "chaos"] as const) {
        run(s, { type: "RANDOMISE", mode, seed: 11 }, e);
        for (const seed of [1, 2, 3, 4, 5, 6]) {
          const f = run(newSession(), { type: "NEW_BEAT", projectId: "prj", input: "", mode: "blank_canvas", randomiser: true }, e)!;
          const rr = run(f.session, { type: "RANDOMISE", mode, seed }, e);
          if (rr) run(rr.session, { type: "QUALITY_CONTROL" }, e);
        }
      }
      run(s, { type: "RESET" }, e);
    }
    seen.add("Unknown randomiser mode.");
    seen.add("Randomiser · Perfect (seed 9): 14 departments locked from options that suit the drum & bass family. No suitable option for: Harmony & Musical Key, Mixing Character. Prompt built.");
    // Rule violations that are hard to reach by normal play.
    seen.add("Question has 11 meaningful options; at least 12 are required.");
    seen.add("This question allows up to 3 selections.");
    seen.add("Main Genre is locked; a new selection requires an explicit unlock first.");
    seen.add("Characters: 1,034 / 1,000 — over the limit. Trim before delivery.");
    seen.add("“Other — manual input” must be present exactly once, as the last option.");
    for (const x of ["Something went wrong.", "Rejected.", "Request failed (500).", "Project not found.", "Session not found.", "Prompt version not found.",
      "Copy blocked: the prompt is not verified within 1,000 characters.", "This browser refused to save (storage full or blocked). Your last change was not saved."]) seen.add(x);

    expect(seen.size).toBeGreaterThan(60);
    if (process.env.I18N_DUMP) {
      const fs = require("node:fs") as typeof import("node:fs");
      fs.writeFileSync(process.env.I18N_DUMP, [...seen].sort().map((m) => `EN ${m}\nCS ${translateMessage(m, "cs")}\nDE ${translateMessage(m, "de")}\n`).join("\n"));
    }
    const untranslated = [...seen].filter((m) => !isTranslatable(m));
    expect(untranslated).toEqual([]);
    for (const m of seen) {
      if (KEEP_ENGLISH.test(m)) { expect(translateMessage(m, "cs")).toBe(m); continue; }
      for (const l of ["cs", "de"] as const) {
        const out = translateMessage(m, l);
        expect(out, `${l}: ${m}`).not.toBe(m);
        expect(out, `${l}: ${m}`).not.toMatch(/\b(the|and|is|are|with|not|locked)\b/);
        for (const mean of MEANINGS) expect(out.includes(mean), `${l}: English meaning left in “${out}”`).toBe(false);
      }
    }
    for (const t of labels) for (const l of ["cs", "de"] as const) expect(localiseLabelList(t, l), t).not.toBe(t);
  });

  it("keeps RuleViolation codes, user words and reference names unchanged", () => {
    expect(translateMessage("[no-open-question] Nothing to skip.", "de")).toBe("[no-open-question] Nichts zu überspringen.");
    expect(translateMessage("Not mapped: purple elephants.", "cs")).toBe("Nepřiřazeno: purple elephants.");
    expect(translateMessage("Reference trait · Travis Scott — MY EYES", "de")).toBe("Merkmal aus der Referenz · Travis Scott — MY EYES");
    expect(translateMessage("Anything unknown stays English.", "cs")).toBe("Anything unknown stays English.");
    expect(translateMessage("Session reset. Saved prompt versions are kept in the project.", "en")).toBe("Session reset. Saved prompt versions are kept in the project.");
  });

  it("localises display values by option id without touching the stored labels or the prompt", () => {
    const e = env();
    let s = dispatch(newSession(), { type: "NEW_BEAT", projectId: "prj", input: "" }, e).session;
    s = answerAll(s, e, 1);
    const r = dispatch(s, { type: "SUNO_PROMPT" }, e);
    const v = r.versions![0]!;
    const before = JSON.stringify(v);
    const genre = v.blueprintSnapshot.genre;
    expect(fieldText(genre, "en")).toBe(genre.value!.selections.map((x) => x.label).join(", "));
    expect(fieldText(genre, "cs")).not.toBe(fieldText(genre, "en"));
    const a = productionIdentity(v.blueprintSnapshot, { references: 0, instrumentalOnly: true }, "de")!;
    expect(a.length).toBeGreaterThan(1);
    expect(productionIdentity(v.blueprintSnapshot, { references: 0, instrumentalOnly: true }, "en")).toBeNull();
    expect(settingLabel(v.settings[0]!, "cs")).toMatch(/^Weirdness: \d+ % – doporučeno\.$/);
    expect(settingLabel(v.settings[0]!, "en")).toBe(v.settings[0]!.label);
    expect(JSON.stringify(v)).toBe(before); // nothing mutated
    expect(r.delivery!.C.countLabel).toMatch(/^Characters: \d+ \/ 1,000$/);
  });
});

/* ---------- German list casing (display only) ---------- */
type AnyField = Parameters<typeof fieldText>[0];
const fld = (...ids: string[]): AnyField => ({
  state: "locked",
  value: { selections: ids.map((id) => ({ optionId: id, label: OPTION_COPY[id]!.label.en })) },
} as unknown as AnyField);

describe("German and Czech list casing", () => {
  it("classifies the first word of every German label as keep-capitalised or lowercase-able", () => {
    const unclassified = Object.values(OPTION_COPY)
      .map((c) => c.label.de.split(" ")[0]!.replace(/,$/, ""))
      .filter((w) => /^\p{Lu}/u.test(w) && !DE_KEEP_CAPITALISED.has(w) && !DE_LOWERCASE_FIRST.has(w));
    expect([...new Set(unclassified)]).toEqual([]);
    for (const w of DE_KEEP_CAPITALISED) expect(DE_LOWERCASE_FIRST.has(w), w).toBe(false);
  });
  it("lowercases German adjectives after the first item, keeps nouns, genres, notes and instruments", () => {
    expect(fieldText(fld("a-nocturnal", "a-melancholic"), "de")).toBe("Nächtlich, melancholisch");
    expect(fieldText(fld("g-dark-trap", "g-lofi"), "de")).toBe("Dunkler melodischer Trap, Lo-Fi Hip-Hop");
    expect(fieldText(fld("g-dark-trap", "g-deep-house"), "de")).toBe("Dunkler melodischer Trap, Deep House");
    expect(fieldText(fld("g-dark-trap", "g-uk-drill"), "de")).toBe("Dunkler melodischer Trap, UK / NY Drill");
    expect(fieldText(fld("i-analogue-pads", "i-felt-piano", "i-fm-bells"), "de")).toBe("Analoge Pads, Felt Piano, FM-Glocken");
    expect(fieldText(fld("h-modal-interchange", "h-aeolian"), "de")).toMatch(/^Modale .+, c-Moll/);
    expect(fieldText(fld("d-punchy-kick-clap", "d-rolling-hats"), "de")).toBe("Knackiger Kick und gelayerter Clap, rollende 1/32-Hi-Hats");
  });
  it("lowercases German values after a colon in section A", () => {
    const fields = { bass: fld("b-long-808"), atmosphere: fld("a-nocturnal", "a-melancholic"), melodicIdentity: fld("m-bell-motif"), harmony: fld("h-aeolian") } as unknown as Parameters<typeof productionIdentity>[0];
    const a = productionIdentity(fields, { references: 0, instrumentalOnly: false }, "de")!.join(" ");
    expect(a).toContain("Bass: lange verzerrte 808");
    expect(a).toContain("Stimmung: nächtlich, melancholisch");
    expect(a).toContain("Leitmelodie: verstimmtes Glockenmotiv");
    expect(a).toContain("c-Moll");
  });
  it("keeps Czech behaviour unchanged", () => {
    expect(fieldText(fld("a-nocturnal", "a-melancholic"), "cs")).toBe("Noční, melancholická");
    expect(fieldText(fld("i-analogue-pads", "i-fm-bells"), "cs")).toBe("Analogové pady, FM zvonky");
    expect(fieldText(fld("a-nocturnal", "a-melancholic"), "en")).toBe("Nocturnal, Melancholic");
  });
});
