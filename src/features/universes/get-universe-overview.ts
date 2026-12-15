import type { EntryCategory } from "@/domain/entry";
import { getGameYear } from "@/domain/game";
import type { MediaAsset } from "@/domain/media-asset";
import { getGameCover } from "@/data/game-covers";
import type { Universe } from "@/domain/universe";
import {
  getEntries,
  getEntriesByGameAndCategory,
  getEntryThumbnail,
} from "@/features/catalog/get-entries";
import { getOfficialGamesByUniverse } from "./get-universes";

// Categorías que se cuentan en el resumen de una saga, con su nombre en plural
const COUNTED: { category: EntryCategory; label: string }[] = [
  { category: "maps", label: "Mapas" },
  { category: "weapons", label: "Armas" },
  { category: "characters", label: "Personajes" },
  { category: "enemies", label: "Enemigos" },
];

// Orden en que se busca la imagen de un juego: una captura de mapa dice más que un render
const THUMBNAIL_ORDER: EntryCategory[] = [
  "maps",
  "characters",
  "weapons",
  "enemies",
];

export type UniverseGameSummary = {
  id: string;
  slug: string;
  name: string;
  year: number;
  entryCount: number;
  thumbnail?: MediaAsset;
  // Portada de la tienda de Steam, si el juego la tiene
  cover?: MediaAsset;
};

export type UniverseOverview = {
  games: UniverseGameSummary[];
  entryCount: number;
  firstYear: number;
  lastYear: number;
  // Cuántas fichas tiene la saga de cada categoría contada (sin las categorías vacías)
  categories: { category: EntryCategory; label: string; value: number }[];
  // Imagen real de la saga: la del primer juego que la tiene
  thumbnail?: MediaAsset;
};

// Cifras reales de una saga calculadas a partir de sus fichas: nada se escribe a mano
export function getUniverseOverview(universe: Universe): UniverseOverview {
  const officialGames = getOfficialGamesByUniverse(universe.id);
  const gameIds = new Set(officialGames.map((game) => game.id));
  const universeEntries = getEntries().filter((entry) =>
    entry.appearances.some((appearance) => gameIds.has(appearance.gameId)),
  );

  const games = officialGames
    .map((game): UniverseGameSummary => {
      const thumbnail = THUMBNAIL_ORDER.flatMap((category) =>
        getEntriesByGameAndCategory(game.id, category).flatMap((entry) => {
          const image = getEntryThumbnail(entry, game.id);
          return image ? [image] : [];
        }),
      )[0];

      return {
        id: game.id,
        slug: game.slug,
        name: game.name,
        year: getGameYear(game),
        entryCount: universeEntries.filter((entry) =>
          entry.appearances.some((appearance) => appearance.gameId === game.id),
        ).length,
        thumbnail,
        cover: getGameCover(game.id),
      };
    })
    .sort((a, b) => a.year - b.year);

  const years = games.map((game) => game.year);

  return {
    games,
    entryCount: universeEntries.length,
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    categories: COUNTED.map(({ category, label }) => ({
      category,
      label,
      value: universeEntries.filter((entry) => entry.category === category)
        .length,
    })).filter((item) => item.value > 0),
    thumbnail: games.find((game) => game.thumbnail)?.thumbnail,
  };
}
