import type { Tri } from "./types";
import { USES_A } from "./uses-a";
import { USES_B } from "./uses-b";
import { USES_C } from "./options-c";

/** "When to choose it" sentence per option id, appended to the plain summary on the card. */
export const OPTION_USE: Readonly<Record<string, Tri>> = { ...USES_A, ...USES_B, ...USES_C };
