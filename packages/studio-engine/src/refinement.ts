import type { CategoryId } from "@sonora/blueprint";

/** Master-prompt section 11 failure modes → the only fields that reopen. */
export interface Symptom {
  id: string;
  label: string;
  affects: CategoryId[];
  /** Suggested fix per category (catalogue option ids), proposed as a recommendation. */
  fixes: Partial<Record<CategoryId, string[]>>;
  explanation: string;
}

export const SYMPTOMS: readonly Symptom[] = [
  { id: "weak-melody", label: "Weak or generic melody", affects: ["melodicIdentity", "melodicArrangement"], fixes: { melodicArrangement: ["ma-call-response"] }, explanation: "Give the lead a defined motif and an answering line so SUNO has a hook to hold." },
  { id: "wrong-lead", label: "Incorrect lead-instrument character", affects: ["melodicIdentity", "instrumentation"], fixes: {}, explanation: "Reopen the lead identity and palette; everything else stays locked." },
  { id: "too-electronic", label: "Too much electronic instrumentation", affects: ["instrumentation", "soundDesign"], fixes: { instrumentation: ["i-felt-piano", "i-nylon-guitar"], soundDesign: ["s-foley"] }, explanation: "Swap synthetic sources for acoustic ones and use organic texture." },
  { id: "too-little-electronic", label: "Too little electronic instrumentation", affects: ["instrumentation", "soundDesign"], fixes: { instrumentation: ["i-analogue-pads", "i-fm-bells"], soundDesign: ["s-filter-sweeps"] }, explanation: "Add synth layers and electronic movement around the acoustic core." },
  { id: "weak-drums", label: "Weak drum impact or wrong groove", affects: ["drums", "tempo"], fixes: { drums: ["d-hard-hitting", "d-punchy-kick-clap"] }, explanation: "Name the kick and snare character explicitly and confirm the tempo feel." },
  { id: "too-much-bass", label: "Excessive bass", affects: ["bass", "mixing"], fixes: { mixing: ["x-separation", "x-centred-low"] }, explanation: "Specify a controlled low end and clear separation from the kick." },
  { id: "too-little-bass", label: "Insufficient bass", affects: ["bass", "mixing"], fixes: { mixing: ["x-sub-heavy", "x-centred-low"] }, explanation: "Ask for a defined bass source and a sub-forward balance." },
  { id: "repetitive-arrangement", label: "Repetitive or underdeveloped arrangement", affects: ["arrangement", "energy"], fixes: { arrangement: ["ar-mid-breakdown", "ar-final-hook"], energy: ["e-peak-release"] }, explanation: "Add section contrast: a breakdown, a bigger final section and an energy arc." },
  { id: "thin-atmosphere", label: "Insufficient atmosphere", affects: ["atmosphere", "soundDesign"], fixes: { soundDesign: ["s-deep-reverb", "s-drone"] }, explanation: "Add space and a sustained texture bed under the parts." },
  { id: "wrong-emotion", label: "Wrong emotional character", affects: ["atmosphere", "harmony"], fixes: {}, explanation: "Reopen atmosphere and harmony together: emotion lives in both." },
  { id: "crowded", label: "Poor melodic balance or crowded instrumentation", affects: ["instrumentation", "melodicArrangement", "mixing"], fixes: { melodicArrangement: ["ma-sparse-lead"], mixing: ["x-separation"] }, explanation: "Fewer simultaneous parts, one clear lead and explicit separation." },
];

export function diagnose(symptomIds: readonly string[]): { symptoms: Symptom[]; reopen: CategoryId[]; explanation: string } {
  const symptoms = SYMPTOMS.filter((s) => symptomIds.includes(s.id));
  const reopen = [...new Set(symptoms.flatMap((s) => s.affects))];
  return { symptoms, reopen, explanation: symptoms.map((s) => s.explanation).join(" ") };
}
