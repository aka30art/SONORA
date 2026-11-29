import type { OptionCopy } from "./types";
import { OPTIONS_A } from "./options-a";
import { OPTIONS_B } from "./options-b";
import { OPTIONS_C } from "./options-c";

/** Display copy for every catalogue option and the manual option, keyed by option id. */
export const OPTION_COPY: Readonly<Record<string, OptionCopy>> = { ...OPTIONS_A, ...OPTIONS_B, ...OPTIONS_C };
