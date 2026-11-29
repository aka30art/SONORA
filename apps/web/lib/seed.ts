/** A fresh 32-bit randomiser seed. The seed is shown with the result, so any roll can be reproduced. */
export function newSeed(): number {
  const a = new Uint32Array(1);
  globalThis.crypto.getRandomValues(a);
  return a[0]! % 1_000_000_000;
}

export const RANDOMISER_MODES = ["perfect", "surprise", "chaos"] as const;
export type RandomiserModeId = (typeof RANDOMISER_MODES)[number];
