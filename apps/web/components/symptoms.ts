import { SYMPTOMS } from "@sonora/studio-engine";
export const SYMPTOM_OPTIONS = SYMPTOMS.map(({ id, label, affects }) => ({ id, label, affects }));
