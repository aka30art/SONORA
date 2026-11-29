import { CATEGORY_IDS, type SessionState, type SettingRecommendation } from "@sonora/blueprint";
import { optionTags, selectedOptionIds } from "@sonora/question-engine";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(n / 5) * 5));

/**
 * Recommended SUNO advanced settings. Recommendations only: never inserted
 * into the Style of Music prompt, never claimed as guaranteed outcomes.
 * Variety is not confirmed on Suno's own pages, so it is labelled "if available".
 */
export function recommendSettings(s: SessionState): SettingRecommendation[] {
  const tags = optionTags(s, false);
  const ids = new Set(selectedOptionIds(s, false));
  const locked = CATEGORY_IDS.filter((c) => s.fields[c].state === "locked");
  const fromRecs = locked.filter((c) => s.fields[c].lockedFromRecommendation).length;
  const experimental = [...ids].filter((id) => /glitch|experimental|modular|granular|unpredictable|wobble/.test(id)).length + (tags.has("experimental") ? 1 : 0);
  const conventional = tags.has("conventional") || ids.has("f-keep-tight");

  // Randomiser mode (from the provenance of locked fields): Chaos and Surprise ask SUNO for more risk.
  const rnd = locked.flatMap((c) => s.fields[c].provenance).find((p) => p.kind === "randomiser");
  const randomMode = rnd?.kind === "randomiser" ? rnd.mode : null;
  let weirdness = 35 + experimental * 10 + (ids.has("f-push-experimental") ? 15 : 0) - (conventional ? 5 : 0) + (randomMode === "chaos" ? 30 : randomMode === "surprise" ? 10 : 0);
  weirdness = clamp(weirdness, 15, randomMode === "chaos" ? 90 : 80);
  const wReason = randomMode === "chaos"
    ? "Chaos randomiser: unrelated departments were combined on purpose; a high value lets SUNO lean into the collisions."
    : randomMode === "surprise"
      ? "Surprise randomiser: half the departments contrast with the genre; a little extra lets SUNO commit to the unusual pairings."
      : weirdness >= 55
    ? "Experimental choices are locked; a higher value lets SUNO take unconventional turns."
    : weirdness <= 30
      ? "Conventional, controlled structure; keep generations close to the written form."
      : "Mostly conventional structure with some character; stay slightly below SUNO's 50% default.";

  let influence = 55 + Math.min(locked.length, 13) * 2.5 - (ids.has("f-producer-rest") ? 5 : 0) - (fromRecs > locked.length / 2 ? 5 : 0);
  influence = clamp(influence, 40, 90);
  const iReason = influence >= 75
    ? `The style text is detailed (${locked.length} locked decisions) and should be followed closely.`
    : `Fewer decisions are locked (${locked.length}); allow SUNO more interpretation.`;

  let variety = 35 + experimental * 10 - (ids.has("f-hard-quantised") || conventional ? 10 : 0) + (ids.has("f-push-experimental") ? 10 : 0) + (randomMode === "chaos" ? 20 : 0);
  variety = clamp(variety, 10, 70);
  const vReason = variety <= 30
    ? "Keeps generations consistent with the prompt."
    : variety >= 50 ? "Encourages wider differences between generations to explore the direction." : "Moderate spread between generations while holding the identity.";

  return [
    { name: "Weirdness", valuePercent: weirdness, reason: wReason, status: "recommendation_only", label: `Weirdness: ${weirdness}% — recommended.` },
    { name: "Style Influence", valuePercent: influence, reason: iReason, status: "recommendation_only", label: `Style Influence: ${influence}% — recommended.` },
    { name: "Variety", valuePercent: variety, reason: `${vReason} Production recommendation, not a confirmed platform setting.`, status: "unconfirmed_control", label: `Variety: ${variety}% — recommended, if available.` },
  ];
}
