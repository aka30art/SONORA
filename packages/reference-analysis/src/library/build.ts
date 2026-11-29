import type { CategoryId } from "@sonora/blueprint";
import { findCatalogueOption } from "@sonora/question-engine";
import type { ArtistEntry, SongEntry, TraitSet } from "../traits";

/**
 * Compact builders for the curated reference library (batch 1).
 *
 * Every entry is an editorial approximation of a widely known, transferable
 * style (genre, palette, groove), never lyrics, melodies or recordings.
 * Departments that are not well established for an artist or song are left
 * empty on purpose: empty is better than a guess.
 *
 * Spec format: "category:option-id,option-id category:option-id".
 */
function parseSpec(spec: string): TraitSet["options"] {
  const options: TraitSet["options"] = {};
  for (const part of spec.trim().split(/\s+/).filter(Boolean)) {
    const [cat, ids] = part.split(":");
    options[cat as CategoryId] = ids!.split(",");
  }
  return options;
}

/** Main genre first, then the main of any sub-genre that does not sit under it (max 2). */
function genres(main: string, subs: string[]): string[] {
  const out = [main];
  for (const id of subs) {
    const mains = findCatalogueOption(id)?.option.mains ?? [];
    if (!mains.includes(main) && mains[0] && !out.includes(mains[0])) out.push(mains[0]);
  }
  return out.slice(0, 2);
}

function traits(main: string, subs: string, spec: string, genreNote: string, notes: TraitSet["notes"] = {}): TraitSet {
  const sub = subs.split(/\s+/).filter(Boolean);
  return {
    options: { genre: genres(main, sub), subgenre: sub, ...parseSpec(spec) },
    notes: { genre: genreNote, subgenre: genreNote, ...notes },
  };
}

type ArtistExtra = Partial<Pick<ArtistEntry, "aliases" | "ambiguous" | "sessionOnly">> & { notes?: TraitSet["notes"] };
type SongExtra = Partial<Pick<SongEntry, "aliases" | "distinctive" | "alwaysOn">> & { notes?: TraitSet["notes"] };

export const A = (id: string, name: string, main: string, subs: string, spec: string, genreNote: string, x: ArtistExtra = {}): ArtistEntry => ({
  id, name, aliases: x.aliases ?? [],
  ...(x.ambiguous ? { ambiguous: true } : {}),
  ...(x.sessionOnly ? { sessionOnly: x.sessionOnly } : {}),
  main,
  traits: traits(main, subs, spec, genreNote, x.notes),
});

export const S = (id: string, artistId: string, title: string, main: string, subs: string, spec: string, genreNote: string, x: SongExtra = {}): SongEntry => ({
  id, artistId, title, aliases: x.aliases ?? [], distinctive: x.distinctive ?? false,
  ...(x.alwaysOn ? { alwaysOn: true } : {}),
  traits: traits(main, subs, spec, genreNote, x.notes),
});
