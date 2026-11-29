/**
 * SONORA design tokens — dark industrial minimalism.
 * Electric cyan is reserved for live, confirmed and locked state only.
 */
export const colours = {
  obsidian: "#0B0B0D",
  graphite: "#1A1A1D",
  graphiteRaised: "#2A2B30",
  steel: "#6B7280",
  bone: "#E6E7EA",
  cyan: "#00E5FF",
  warning: "#F5B841",
  error: "#FF5C6C",
} as const;

export const typography = {
  sans: `"Avenir Next", "Futura PT", Futura, "Century Gothic", "Segoe UI", ui-sans-serif, system-ui, sans-serif`,
  mono: `"JetBrains Mono", "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`,
} as const;

export const brand = {
  name: "SONORA",
  product: "Beat Builder Prompt Studio",
  tagline: "Shape the Sound. Build the Music.",
} as const;

/** Semantic state → style rule (documented in docs/brand/tokens.md). */
export const stateStyles = {
  locked: "cyan border + lock icon",
  live: "cyan text",
  recommended: "outlined graphite, dashed",
  pending: "solid bone outline, not cyan",
  empty: "hidden",
} as const;
