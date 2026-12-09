import type { EntryCategory } from "@/domain/entry";
import { getEntries, getEntryThumbnail } from "./get-entries";
import { getGameById } from "@/features/universes/get-universes";

// Lo mínimo de una ficha para listarla y filtrarla en /explorar: viaja al navegador, así que va recortado
export type ExploreItem = {
  slug: string;
  name: string;
  category: EntryCategory;
  summary: string;
  universeIds: string[];
  gameCount: number;
  thumb?: { src: string; alt: string; width: number; height: number };
};

const SUMMARY_LIMIT = 140;

function shorten(text: string): string {
  return text.length > SUMMARY_LIMIT
    ? `${text.slice(0, SUMMARY_LIMIT).trimEnd()}…`
    : text;
}

export function getExploreItems(): ExploreItem[] {
  return getEntries().map((entry) => {
    const universeIds = [
      ...new Set(
        entry.appearances.flatMap((appearance) => {
          const game = getGameById(appearance.gameId);
          return game ? [game.universeId] : [];
        }),
      ),
    ];
    // La primera aparición que tenga imagen pone la miniatura
    const image = entry.appearances
      .map((appearance) => getEntryThumbnail(entry, appearance.gameId))
      .find(Boolean);

    return {
      slug: entry.slug,
      name: entry.name,
      category: entry.category,
      summary: shorten(entry.summary),
      universeIds,
      gameCount: entry.appearances.length,
      thumb: image
        ? {
            src: image.src,
            alt: "",
            width: image.width,
            height: image.height,
          }
        : undefined,
    };
  });
}
