/**
 * Name filter: artist and song names are reference points only and must never
 * be compiled into the Style of Music prompt.
 */
export interface NameEntry {
  name: string;
  /** Common-word names (e.g. "Future") are matched case-sensitively so that
   *  musical terms such as "future bass" survive. */
  caseSensitive?: boolean;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function foldAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
}

function namePattern(entry: NameEntry): RegExp {
  const core = escapeRegExp(foldAccents(entry.name.trim())).replace(/\s+/g, "\\s+");
  // Word-ish boundaries that also work for names with punctuation (FE!N, J. Cole).
  return new RegExp(`(?<![\\p{L}\\p{N}])${core}(?![\\p{L}\\p{N}])`, entry.caseSensitive ? "gu" : "giu");
}

const LEAD_INS = [
  "in the style of",
  "inspired by",
  "influenced by",
  "reminiscent of",
  "similar to",
  "sounds like",
  "à la",
  "a la",
  "like",
  "by",
];

const TRAILERS = ["-style", " style", " type beat", "-type beat", " type", "-esque", "'s", "’s"];

const MARK = "\u0000";

export interface NameFilterResult {
  text: string;
  removed: string[];
}

/** Strip every listed name (and "in the style of X", "X-style", "X type beat"). */
export function filterNames(text: string, names: readonly NameEntry[]): NameFilterResult {
  let out = foldAccents(text);
  const removed: string[] = [];
  const sorted = [...names].filter((n) => n.name.trim().length > 1).sort((a, b) => b.name.length - a.name.length);
  let lower = out.toLowerCase();
  for (const entry of sorted) {
    // Fast path: skip names whose first word does not occur at all (keeps long name lists cheap).
    const head = foldAccents(entry.name.trim()).toLowerCase().split(/\s+/)[0]!;
    if (!lower.includes(head)) continue;
    const base = namePattern(entry).source;
    const flags = entry.caseSensitive ? "gu" : "giu";
    const lead = `(?:(?:${LEAD_INS.map(escapeRegExp).join("|")})\\s+)?`;
    const trail = `(?:${TRAILERS.map(escapeRegExp).join("|")})?`;
    const full = new RegExp(`${lead}${base}${trail}`, flags);
    if (full.test(out)) {
      removed.push(entry.name);
      out = out.replace(new RegExp(`${lead}${base}${trail}`, flags), MARK);
      lower = out.toLowerCase();
    }
  }
  if (removed.length) {
    // Remove connective debris left around a removed name ("on", "from", "and", "feat.").
    let prev = "";
    while (prev !== out) {
      prev = out;
      out = out
        .replace(/(?<![\p{L}])(?:on|from|in|of|the|by|with|and|feat\.?|ft\.?|x|vs\.?)\s*\u0000/giu, MARK)
        .replace(/\u0000\s*(?:on|from|and|feat\.?|ft\.?|x|vs\.?)(?![\p{L}])/giu, MARK)
        .replace(/\u0000(?:\s*\u0000)+/g, MARK);
    }
    out = tidyPunctuation(out.replace(/\u0000/g, " "));
  }
  return { text: removed.length ? out : text, removed };
}

export function findNames(text: string, names: readonly NameEntry[]): string[] {
  const folded = foldAccents(text);
  return names.filter((n) => n.name.trim().length > 1 && namePattern(n).test(folded)).map((n) => n.name);
}

/** Collapse the debris left after removals. */
export function tidyPunctuation(s: string): string {
  return s
    .replace(/[ \t]+/g, " ")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/([,;:])\s*(?=[,;:.])/g, "")
    .replace(/^[\s,;:—–-]+/, "")
    .replace(/[\s,;:—–-]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
