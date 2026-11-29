import {
  CATEGORIES, CATEGORY_IDS, SECTION_ORDER, SECTION_TITLES, describeField,
  type BlueprintSectionId, type CategoryId, type SessionState, type SettingRecommendation,
} from "@sonora/blueprint";
import { canCopy, type NameEntry, type Verification } from "@sonora/verifier";
import { compileSunoPrompt, impliedMains, type CompiledPrompt, type CompileOptions } from "./compile";
import { qualityControl, type QcReport } from "./qc";
import { recommendSettings } from "./settings";

export type ItemStatus = "confirmed" | "recommendation-accepted" | "recommendation-open" | "pending";

export interface BlueprintItem {
  category: CategoryId;
  title: string;
  value: string;
  status: ItemStatus;
  source: string;
}

export interface BlueprintSectionView {
  id: BlueprintSectionId;
  title: string;
  confirmed: BlueprintItem[];
  recommended: BlueprintItem[];
}

function sourceOf(s: SessionState, c: CategoryId): string {
  const f = s.fields[c];
  const p = f.provenance[0];
  if (!p) return "";
  switch (p.kind) {
    case "user_option": return "Your selection";
    case "user_manual": return "Your manual input";
    case "user_direct": return "Your direct instruction";
    case "reference": {
      const r = s.references.find((x) => x.id === p.referenceId);
      return r ? `Reference trait · ${[r.artist, r.song].filter(Boolean).join(" — ")}` : "Reference trait";
    }
    case "producer": return "Producer recommendation";
    case "variation": return "Promoted variation";
    case "refinement": return `Refinement · ${p.symptom}`;
    case "randomiser": return `Randomiser · ${p.mode === "perfect" ? "Perfect" : p.mode === "surprise" ? (p.unusual ? "Surprise (contrast)" : "Surprise (in family)") : "Chaos"}`;
  }
}

/** Seven blueprint blocks (plus final direction): confirmed vs recommended, empty fields hidden. */
export function blueprintView(s: SessionState): BlueprintSectionView[] {
  return SECTION_ORDER.map((id) => {
    const cats = CATEGORY_IDS.filter((c) => CATEGORIES[c].section === id);
    const items: BlueprintItem[] = cats
      .filter((c) => s.fields[c].state !== "empty")
      .map((c) => {
        const f = s.fields[c];
        const status: ItemStatus = f.state === "locked" ? (f.lockedFromRecommendation ? "recommendation-accepted" : "confirmed") : f.state === "pending" ? "pending" : "recommendation-open";
        return { category: c, title: CATEGORIES[c].title, value: describeField(f), status, source: sourceOf(s, c) };
      });
    return { id, title: SECTION_TITLES[id], confirmed: items.filter((i) => i.status === "confirmed"), recommended: items.filter((i) => i.status !== "confirmed") };
  }).filter((sec) => sec.confirmed.length + sec.recommended.length > 0);
}

export interface Delivery {
  order: ["A", "B", "C", "D", "E"];
  A: { title: "Production Identity"; text: string[] };
  B: { title: "Locked Production Blueprint"; sections: BlueprintSectionView[] };
  C: { title: "Final SUNO Style of Music Prompt"; text: string; verification: Verification; countLabel: string; copyEnabled: boolean };
  D: { title: "SUNO Advanced Settings"; settings: SettingRecommendation[]; note: string };
  E: { title: "Producer's Final Notes"; notes: string[] };
  compiled: CompiledPrompt;
  qc: QcReport;
}

const lockedLabels = (s: SessionState, c: CategoryId) =>
  s.fields[c].state === "locked" ? describeField(s.fields[c]).replace(/“|”/g, "") : "";

/** Short musical phrases for a locked field (for prose, not the prompt). */
const phrase = (s: SessionState, c: CategoryId, max = 2) => {
  const f = s.fields[c];
  if (f.state !== "locked" || !f.value) return "";
  if (f.value.manual?.mode === "override") return f.value.manual.text;
  const lc = (x: string) => (/^[A-Z][a-z]/.test(x) && !/^[A-G] (minor|major)|^[A-G][a-z]+ (Dorian|Phrygian|Lydian|Mixolydian)/.test(x) ? x[0]!.toLowerCase() + x.slice(1) : x);
  const parts = f.value.selections.slice(0, max).map((x) => lc(x.short || x.label));
  if (!parts.length && f.value.manual) parts.push(f.value.manual.text);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0] ?? "";
};

/** Sub-genre labels, plus any main genre a chosen sub-genre does not already imply. */
export function genreIdentityLabel(s: SessionState): string {
  const sub = s.fields.subgenre?.state === "locked" ? lockedLabels(s, "subgenre") : "";
  if (!sub) return lockedLabels(s, "genre");
  const main = s.fields.genre;
  if (main.state !== "locked" || !main.value) return sub;
  const implied = impliedMains(s);
  const extra = main.value.selections.filter((x) => !implied.includes(x.optionId)).map((x) => x.label);
  if (main.value.manual?.text) extra.push(main.value.manual.text);
  return [sub, ...extra].join(", ");
}

function identity(s: SessionState, compiled: CompiledPrompt): string[] {
  const out: string[] = [];
  const genre = genreIdentityLabel(s) || "An original instrumental";
  const tempo = phrase(s, "tempo", 1);
  const key = phrase(s, "harmony", 1);
  out.push(`${genre}${tempo ? ` at ${tempo}` : ""}${key ? `, ${key}` : ""}.`);
  const lead = phrase(s, "melodicIdentity", 1);
  const drums = phrase(s, "drums");
  const bass = phrase(s, "bass", 1);
  const parts = [lead && `a ${lead} lead`, drums && `${drums} drums`, bass].filter(Boolean);
  if (parts.length) out.push(`Built around ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0]}.`);
  const atmos = phrase(s, "atmosphere", 3);
  const prod = phrase(s, "productionAesthetic", 1);
  if (atmos || prod) out.push(`${atmos ? `${atmos[0]!.toUpperCase()}${atmos.slice(1)} atmosphere` : "Production"}${prod ? ` with a ${prod} finish` : ""}.`);
  if (s.references.length) out.push(`Reference-led: ${s.references.length} reference${s.references.length > 1 ? "s" : ""} translated into transferable traits; no names in the prompt.`);
  else if (compiled.instrumentalOnly) out.push("Instrumental only, as requested.");
  return out.slice(0, 4);
}

function notes(s: SessionState, compiled: CompiledPrompt, qc: QcReport): string[] {
  const out: string[] = [];
  const v = compiled.verification;
  if (compiled.trimLog.length) out.push(`Trimmed by priority to fit: ${compiled.trimLog.map((t) => t.split(" (")[0]).join(", ")}.`);
  if (!v.inTargetBand && v.count < v.targetBand[0]) out.push(`${v.count} characters is valid but below the ${v.targetBand[0]}–${v.targetBand[1]} target band. Locking more detail (drums, mix, arrangement) would sharpen the result.`);
  for (const i of qc.issues.filter((x) => x.severity !== "info").slice(0, 3)) out.push(i.message);
  if (compiled.excludedRecommendations.length) out.push(`Not in the prompt (recommendations not accepted): ${compiled.excludedRecommendations.map((c) => CATEGORIES[c].title).join(", ")}.`);
  if (s.references.length) out.push("References are inspiration only. The prompt carries traits, not artist or song names; no lyrics or note-for-note recreation.");
  out.push("If the first generation misses, use Prompt Refinement: pick the symptom and only the affected fields reopen.");
  out.push("Paste the prompt into SUNO's Style of Music field and set the sliders yourself. Commercial rights depend on your SUNO plan.");
  return out;
}

/** Delivery A–E in fixed order. Section C is rendered only from a verification of its exact text. */
export function buildDelivery(s: SessionState, opts: CompileOptions & { names?: readonly NameEntry[] } = {}): Delivery {
  const compiled = compileSunoPrompt(s, opts);
  const qc = qualityControl(s, compiled, opts.names ?? []);
  const settings = recommendSettings(s);
  return {
    order: ["A", "B", "C", "D", "E"],
    A: { title: "Production Identity", text: identity(s, compiled) },
    B: { title: "Locked Production Blueprint", sections: blueprintView(s) },
    C: { title: "Final SUNO Style of Music Prompt", text: compiled.text, verification: compiled.verification, countLabel: compiled.verification.label, copyEnabled: canCopy(compiled.text, compiled.verification) },
    D: { title: "SUNO Advanced Settings", settings, note: "Recommendations only — set them yourself in SUNO. They are not part of the prompt text. Controls vary by SUNO version." },
    E: { title: "Producer's Final Notes", notes: notes(s, compiled, qc) },
    compiled,
    qc,
  };
}
