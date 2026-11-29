import type { CategoryId } from "./categories";
import type {
  DirectMapping, FieldValue, ManualValue, Provenance, Question, ReferenceInput, StartingMode,
} from "./types";

interface Base { at: string }

export type SessionEvent =
  | (Base & { type: "SessionStarted"; sessionId: string; projectId: string; mode: StartingMode; input: string; references: ReferenceInput[] })
  | (Base & { type: "ReferenceAdded"; reference: ReferenceInput })
  | (Base & { type: "RecommendationProposed"; category: CategoryId; value: FieldValue; reason: string; provenance: Provenance[] })
  | (Base & { type: "RecommendationRejected"; category: CategoryId })
  | (Base & { type: "QuestionAsked"; question: Question })
  /** “Show different options”: same question, same number, a fresh page of answers. Never locks anything. */
  | (Base & { type: "OptionsRefreshed"; questionId: string; options: Question["options"]; shown: string[]; reshuffled: boolean })
  | (Base & { type: "OptionSelected"; questionId: string; optionIds: string[] })
  | (Base & { type: "ManualEntered"; category: CategoryId; questionId?: string; manual: ManualValue; source: "manual" | "direct" })
  | (Base & { type: "DirectMappingProposed"; mapping: DirectMapping; values: { category: CategoryId; value: FieldValue }[] })
  | (Base & { type: "DirectMappingRejected" })
  | (Base & { type: "SelectionCleared"; category: CategoryId })
  /** The ONLY event that can set a field to locked. Emitted on explicit Confirm. */
  | (Base & { type: "DecisionConfirmed"; category: CategoryId; source: "pending" | "recommendation" })
  | (Base & { type: "DecisionUnlocked"; category: CategoryId; reason: string; requeue: boolean })
  | (Base & { type: "QuestionSkipped"; questionId: string })
  | (Base & { type: "ModeChanged"; producerMode?: { enabled: boolean; scope: "session" | CategoryId[] }; manualMode?: boolean })
  | (Base & { type: "PhaseChanged"; phase: "questioning" | "review" | "delivered" })
  | (Base & { type: "LockedValueRestored"; category: CategoryId; value: FieldValue; provenance: Provenance[] })
  | (Base & { type: "SessionReset" });

export type SessionEventType = SessionEvent["type"];
