import { CATEGORY_IDS, type CategoryId } from "./categories";
import type { BlueprintField, SessionState } from "./types";

export type ProjectStatus = "Idea" | "In session" | "Prompt ready" | "Refining" | "Final" | "Archived";

export interface Project {
  id: string;
  name: string;
  tags: string[];
  status: ProjectStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  sessionIds: string[];
  /** Account that owns the project (browser accounts on the static build). Absent on the server runtime. */
  ownerId?: string;
}

export type SettingName = "Weirdness" | "Style Influence" | "Variety";

export interface SettingRecommendation {
  name: SettingName;
  valuePercent: number;
  reason: string;
  /** Never inserted into prompt text. Variety is unconfirmed on Suno's own pages. */
  status: "recommendation_only" | "unconfirmed_control";
  label: string;
}

export interface PromptVersion {
  id: string;
  projectId: string;
  sessionId: string;
  number: number; // v1, v2 …
  kind: "main" | "refinement" | "variation";
  parentVersionId?: string;
  createdAt: string;
  blueprintVersion: number;
  blueprintSnapshot: Record<CategoryId, BlueprintField>;
  stylePrompt: string;
  verifiedCount: number;
  withinLimit: boolean;
  inTargetBand: boolean;
  countLabel: string;
  settings: SettingRecommendation[];
  producerNotes: string[];
  refinement?: { symptoms: string[]; reopened: CategoryId[]; explanation: string; note?: string };
  variation?: { openCategories: CategoryId[]; title: string };
  promoted?: boolean;
  copyHistory: string[];
  generationNotes: { at: string; text: string; rating?: number; symptoms?: string[] }[];
}

export interface FieldChange {
  category: CategoryId;
  before: string;
  after: string;
}

export function describeField(f: BlueprintField | undefined): string {
  if (!f || !f.value) return "—";
  const parts = f.value.manual?.mode === "override" ? [] : f.value.selections.map((s) => s.label);
  if (f.value.manual) parts.push(`“${f.value.manual.text}”`);
  return parts.join(", ") || "—";
}

export function diffBlueprints(a: Record<CategoryId, BlueprintField>, b: Record<CategoryId, BlueprintField>): FieldChange[] {
  const out: FieldChange[] = [];
  for (const c of CATEGORY_IDS) {
    const before = describeField(a[c]);
    const after = describeField(b[c]);
    if (before !== after) out.push({ category: c, before, after });
  }
  return out;
}

export interface ClauseDiff {
  kept: string[];
  added: string[];
  removed: string[];
}

export function splitClauses(prompt: string): string[] {
  return prompt.split(/(?<=\.)\s+/).map((c) => c.trim()).filter(Boolean);
}

/** Sentence-level diff between two compiled prompts. */
export function diffPrompts(before: string, after: string): ClauseDiff {
  const a = splitClauses(before);
  const b = splitClauses(after);
  return {
    kept: b.filter((c) => a.includes(c)),
    added: b.filter((c) => !a.includes(c)),
    removed: a.filter((c) => !b.includes(c)),
  };
}

export function snapshotFields(s: SessionState): Record<CategoryId, BlueprintField> {
  return structuredClone(s.fields);
}
