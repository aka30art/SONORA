import { CATEGORY_IDS, type CategoryId, type FieldValue, type SessionState } from "@sonora/blueprint";
import { CATALOGUE, findCatalogueOption } from "./catalogue";
import type { CatalogueOption, Family } from "./catalogue-types";

/** Values that count for context: locked first, then pending/recommended. */
export function effectiveValue(s: SessionState, c: CategoryId, includeUnconfirmed = true): FieldValue | null {
  const f = s.fields[c];
  if (f.state === "locked") return f.value;
  if (includeUnconfirmed && (f.state === "pending" || f.state === "recommended")) return f.value;
  return null;
}

export function selectedOptionIds(s: SessionState, includeUnconfirmed = true): string[] {
  return CATEGORY_IDS.flatMap((c) => effectiveValue(s, c, includeUnconfirmed)?.selections.map((x) => x.optionId) ?? []);
}

const KEYWORD_FAMILIES: [RegExp, Family][] = [
  [/\btrap|rage|808/i, "trap"], [/\bdrill/i, "drill"], [/boom.?bap|hip.?hop|sample/i, "boombap"],
  [/lo.?fi|chill/i, "lofi"], [/r&b|rnb|soul/i, "rnb"], [/\bpop\b/i, "pop"], [/house|techno|club|garage/i, "house"],
  [/drum.?(&|and|n).?bass|dnb|jungle/i, "dnb"], [/synthwave|retro|80s|outrun/i, "synthwave"],
  [/afro|amapiano|dancehall|reggaeton/i, "afro"], [/cinematic|orchestral|film|score|epic/i, "cinematic"],
  [/ambient|downtempo|drone/i, "ambient"], [/acoustic|live band|guitar|organic|folk/i, "organic"],
  [/experimental|glitch|idm|hyperpop/i, "experimental"],
  [/techno/i, "techno"], [/garage|2.?step|grime|bassline/i, "garage"], [/reggae|dancehall|\bdub\b|ska\b/i, "reggae"],
  [/latin|reggaeton|salsa|baile|cumbia|bachata|dembow/i, "latin"], [/jazz|swing|bebop/i, "jazz"], [/\bfunk|disco|boogie/i, "funk"],
  [/rock|metal|punk|grunge|blues/i, "rock"], [/folk|country|bluegrass|americana/i, "folk"], [/gospel|church|worship/i, "gospel"],
];

export function familiesFromText(text: string): Family[] {
  return [...new Set(KEYWORD_FAMILIES.filter(([re]) => re.test(text)).map(([, f]) => f))];
}

/** Genre families for the session, from the (locked or proposed) main genre and sub-genre fields. */
export function sessionFamilies(s: SessionState): Family[] {
  const fams = new Set<Family>();
  for (const c of ["genre", "subgenre"] as const) {
    const v = s.fields[c] ? effectiveValue(s, c) : undefined;
    if (!v) continue;
    for (const sel of v.selections) {
      const found = CATALOGUE[c].find((g) => g.id === sel.optionId);
      found?.defines?.forEach((f) => fams.add(f));
    }
    if (v.manual) familiesFromText(v.manual.text).forEach((f) => fams.add(f));
  }
  return [...fams];
}

export function optionTags(s: SessionState, includeUnconfirmed = false): Set<string> {
  const tags = new Set<string>();
  for (const id of selectedOptionIds(s, includeUnconfirmed)) findCatalogueOption(id)?.option.tags?.forEach((t) => tags.add(t));
  return tags;
}

export function familyScore(o: CatalogueOption, fams: readonly Family[]): number {
  if (!o.families || o.families.length === 0) return 1;
  if (fams.length === 0) return 1;
  return o.families.some((f) => fams.includes(f)) ? 2 : 0;
}
