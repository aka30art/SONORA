/** The fifteen master-prompt question categories (section 04). */
export const CATEGORY_IDS = [
  "genre",
  "atmosphere",
  "melodicIdentity",
  "instrumentation",
  "drums",
  "bass",
  "melodicArrangement",
  "tempo",
  "harmony",
  "productionAesthetic",
  "soundDesign",
  "arrangement",
  "energy",
  "mixing",
  "finalDirection",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export type BlueprintSectionId =
  | "trackIdentity"
  | "rhythmicFoundation"
  | "lowEnd"
  | "melodicFoundation"
  | "soundDesign"
  | "arrangement"
  | "productionAesthetic"
  | "finalDirection";

export type SelectionMode = { kind: "single" } | { kind: "multi"; max: number };

export interface CategoryMeta {
  id: CategoryId;
  number: string; // "01".."15"
  title: string;
  question: string;
  /** Wording used in Reference-Led sessions: refine, do not restart. */
  referenceQuestion: string;
  section: BlueprintSectionId;
  selection: SelectionMode;
}

export const CATEGORIES: Readonly<Record<CategoryId, CategoryMeta>> = Object.freeze({
  genre: { id: "genre", number: "01", title: "Genre & Musical Identity", question: "What musical direction should this beat take?", referenceQuestion: "Which genre identity should the reference-led beat settle on?", section: "trackIdentity", selection: { kind: "multi", max: 2 } },
  atmosphere: { id: "atmosphere", number: "02", title: "Emotional Atmosphere", question: "What emotional atmosphere should it carry?", referenceQuestion: "Keep the reference's atmosphere, or shift it?", section: "trackIdentity", selection: { kind: "multi", max: 3 } },
  melodicIdentity: { id: "melodicIdentity", number: "03", title: "Melodic Identity", question: "What should the main melodic idea be?", referenceQuestion: "Which melodic identity should lead, based on the reference?", section: "melodicFoundation", selection: { kind: "single" } },
  instrumentation: { id: "instrumentation", number: "04", title: "Instrumentation", question: "Which instruments and sound sources make up the palette?", referenceQuestion: "Which instruments from the reference palette should stay, and what should change?", section: "melodicFoundation", selection: { kind: "multi", max: 4 } },
  drums: { id: "drums", number: "05", title: "Drum Character", question: "How should the drums hit and move?", referenceQuestion: "How close to the reference's drum character should the groove sit?", section: "rhythmicFoundation", selection: { kind: "multi", max: 3 } },
  bass: { id: "bass", number: "06", title: "Bass & Low-End", question: "What should carry the low end?", referenceQuestion: "Which low-end character should carry over from the reference?", section: "lowEnd", selection: { kind: "multi", max: 2 } },
  melodicArrangement: { id: "melodicArrangement", number: "07", title: "Melodic Arrangement", question: "How should the melodic parts interact?", referenceQuestion: "How should the melodic parts interact around the reference-led lead?", section: "melodicFoundation", selection: { kind: "multi", max: 2 } },
  tempo: { id: "tempo", number: "08", title: "Tempo & Rhythm", question: "What tempo and rhythmic feel?", referenceQuestion: "Keep the reference's tempo and feel, or move it?", section: "trackIdentity", selection: { kind: "single" } },
  harmony: { id: "harmony", number: "09", title: "Harmony & Musical Key", question: "What harmonic world and key?", referenceQuestion: "Which harmonic colour should the reference-led beat use?", section: "melodicFoundation", selection: { kind: "single" } },
  productionAesthetic: { id: "productionAesthetic", number: "10", title: "Production Aesthetic", question: "What should the overall production sound like?", referenceQuestion: "Which production texture from the reference should carry over?", section: "productionAesthetic", selection: { kind: "multi", max: 2 } },
  soundDesign: { id: "soundDesign", number: "11", title: "Sound Design", question: "Which textures and effects add detail?", referenceQuestion: "Which sound-design details should frame the reference-led beat?", section: "soundDesign", selection: { kind: "multi", max: 3 } },
  arrangement: { id: "arrangement", number: "12", title: "Arrangement & Structure", question: "How should the beat be structured?", referenceQuestion: "How should the structure develop from the reference's shape?", section: "arrangement", selection: { kind: "multi", max: 3 } },
  energy: { id: "energy", number: "13", title: "Energy & Dynamic Progression", question: "How should the energy develop from start to finish?", referenceQuestion: "How should the energy arc compare with the reference?", section: "arrangement", selection: { kind: "single" } },
  mixing: { id: "mixing", number: "14", title: "Mixing Character", question: "What mix character should it have?", referenceQuestion: "Which mix character should the reference-led beat have?", section: "productionAesthetic", selection: { kind: "multi", max: 2 } },
  finalDirection: { id: "finalDirection", number: "15", title: "Final Creative Direction", question: "Any remaining requirements before the prompt is built?", referenceQuestion: "Any remaining requirements before the prompt is built?", section: "finalDirection", selection: { kind: "multi", max: 2 } },
});

export const SECTION_TITLES: Readonly<Record<BlueprintSectionId, string>> = Object.freeze({
  trackIdentity: "Track Identity",
  rhythmicFoundation: "Rhythmic Foundation",
  lowEnd: "Low-End",
  melodicFoundation: "Melodic Foundation",
  soundDesign: "Sound Design",
  arrangement: "Arrangement",
  productionAesthetic: "Production Aesthetic",
  finalDirection: "Final Direction",
});

export const SECTION_ORDER: readonly BlueprintSectionId[] = [
  "trackIdentity",
  "rhythmicFoundation",
  "lowEnd",
  "melodicFoundation",
  "soundDesign",
  "arrangement",
  "productionAesthetic",
  "finalDirection",
];

export function isCategoryId(x: unknown): x is CategoryId {
  return typeof x === "string" && (CATEGORY_IDS as readonly string[]).includes(x);
}
