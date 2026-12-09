import type { EntryCategory } from "@/domain/entry";
import { getEntries, getEntryThumbnail } from "./get-entries";
import { getGameById } from "@/features/universes/get-universes";

// Lo mínimo de una ficha para listarla y filtrarla en /explorar. El resumen va entero porque se busca en él;
// la tarjeta lo recorta a tres líneas con CSS.
export type ExploreItem = {
  slug: string;
  name: string;
  category: EntryCategory;
  summary: string;
  universeIds: string[];
  gameCount: number;
  thumb?: { src: string; alt: string; width: number; height: number };
};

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
      summary: entry.summary,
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
