import type { Entry } from "@/domain/entry";
import { czMapCaptures } from "./cz-map-captures";
import { levelCaptures } from "./levels/level-captures";
import { mpMapCaptures } from "./mp-map-captures";
import { steamSources } from "./steam-sources";

// Un capítulo o misión sin imagen propia usa como portada la foto de su primer nivel
export function withLevelCovers(entry: Entry): Entry {
  if (entry.category !== "maps") return entry;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const own = czMapCaptures.find(([id]) => id === entry.id);
      if (own && appearance.gameId === "counter-strike-condition-zero") {
        const [, map, width, height] = own;
        return {
          ...appearance,
          images: {
            original: {
              src: `/images/levels/${appearance.gameId}/${map}.webp`,
              alt: `${entry.name}, captura del juego`,
              width,
              height,
              source: steamSources[appearance.gameId],
              credit: `Captura propia del mapa ${map}`,
              license: "Material del juego © Valve",
            },
          },
        };
      }
      const first = [...levelCaptures, ...mpMapCaptures].find(
        ([chapterId, , gameId]) =>
          chapterId === entry.id && gameId === appearance.gameId,
      );
      const source = steamSources[appearance.gameId];
      if (appearance.images || !first || !source) return appearance;
      const [, map, gameId, width, height] = first;
      return {
        ...appearance,
        images: {
          original: {
            src: `/images/levels/${gameId}/${map}.webp`,
            alt: `${entry.name}, captura del juego`,
            width,
            height,
            source,
            credit: `Captura propia del mapa ${map}`,
            license: "Material del juego © Valve",
          },
        },
      };
    }),
  };
}
