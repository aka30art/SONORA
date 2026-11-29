import type { CategoryId, SelectionMode } from "./categories";

/** A selectable option on a question card. */
export interface QuestionOption {
  id: string;
  kind: "option" | "manual";
  label: string;
  /** One-line musical meaning shown on the card. */
  meaning: string;
  /** Prompt phrase used by the compiler (empty for the manual option). */
  clause: string;
  /** Shorter phrase used when the compiler has to trim. */
  short?: string;
  /** Optional track example: illustrates this characteristic only. */
  example?: { track: string; demonstrates: string };
  /** Recommended for this session (reference trait or producer pick). */
  recommended?: boolean;
  recommendationReason?: string;
}

export const MANUAL_OPTION_ID = "other-manual";
export const MANUAL_OPTION_LABEL = "Other — manual input";

export interface Question {
  id: string;
  number: number; // 1..MAX_QUESTIONS (20) within the session
  category: CategoryId;
  categoryNumber: string;
  categoryTitle: string;
  prompt: string;
  selection: SelectionMode;
  options: QuestionOption[];
  reason: string; // why the planner asked it
  refinement?: boolean;
  /** Ids shown so far on this question across refreshes, oldest first (persisted so a reload keeps the page). */
  shown?: string[];
  /** How many times “Show different options” was used on this question. */
  refreshes?: number;
  /** The last refresh had nothing unseen left: the same pool was reshuffled. */
  reshuffled?: boolean;
}

export interface OptionRef {
  optionId: string;
  label: string;
  clause: string;
  short?: string;
}

export interface ManualValue {
  text: string;
  /** override replaces selections; supplement adds to them. */
  mode: "override" | "supplement";
}

export interface FieldValue {
  selections: OptionRef[];
  manual?: ManualValue;
}

export type Provenance =
  | { kind: "user_option"; questionId: string; optionIds: string[] }
  | { kind: "user_manual"; questionId?: string; text: string }
  | { kind: "user_direct"; text: string }
  | { kind: "reference"; referenceId: string; trait: string }
  | { kind: "producer"; reason: string }
  | { kind: "variation"; parentVersionId: string }
  | { kind: "refinement"; symptom: string }
  | { kind: "randomiser"; mode: "perfect" | "surprise" | "chaos"; seed: number; unusual?: boolean };

export type FieldState = "empty" | "recommended" | "pending" | "locked";

export interface Recommendation {
  value: FieldValue;
  reason: string;
  provenance: Provenance[];
}

export interface BlueprintField {
  category: CategoryId;
  state: FieldState;
  /** Value for the current state (null when empty). */
  value: FieldValue | null;
  provenance: Provenance[];
  /** ISO time. Set only by an explicit DecisionConfirmed event. */
  lockedAt?: string;
  /** Outstanding or accepted producer/reference recommendation. */
  recommendation?: Recommendation;
  /** True when the lock came from accepting a recommendation. */
  lockedFromRecommendation?: boolean;
  skipped?: boolean;
}

export interface ReferenceInput {
  id: string;
  raw: string;
  artist?: string;
  song?: string;
  /** Matched in the curated trait catalogue. */
  known: boolean;
  level: "song" | "artist" | "unknown";
  /** Transferable traits per category, for transparency. */
  traits: { category: CategoryId; note: string }[];
  /** Track example aliases that must never be compiled. */
  names: string[];
  ambiguousNames?: string[];
}

export interface DirectMapping {
  text: string;
  categories: CategoryId[];
  unmapped: string[];
}

export type StartingMode = "blank_canvas" | "reference_led";

export interface QuestionLogEntry {
  number: number;
  questionId: string;
  category: CategoryId;
  askedAt: string;
  outcome: "open" | "locked" | "skipped";
  refinement?: boolean;
}

export interface SessionState {
  id: string;
  projectId: string;
  createdAt: string;
  updatedAt: string;
  startingMode: StartingMode;
  initialInput: string;
  producerMode: { enabled: boolean; scope: "session" | CategoryId[] };
  manualMode: boolean;
  references: ReferenceInput[];
  fields: Record<CategoryId, BlueprintField>;
  questionsAsked: number;
  questionLog: QuestionLogEntry[];
  openQuestion: Question | null;
  pendingMapping: DirectMapping | null;
  refinementQueue: CategoryId[];
  phase: "questioning" | "review" | "delivered";
  /** Incremented on every lock/unlock: the blueprint version. */
  blueprintVersion: number;
  /** Producer-mode choices or variation picks awaiting the user. */
  eventCount: number;
}
