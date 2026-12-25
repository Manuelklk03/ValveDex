import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";

// Fichas que no son un solo modelo sino varios: [ficha, juego, nombre del juego, tienda, tamaños]
const variants: [string, string, string, string, [number, number][]][] = [
  [
    "cs-char-hostage",
    "counter-strike",
    "Counter-Strike 1.6",
    "https://store.steampowered.com/app/10/CounterStrike/",
    [
      [291, 930],
      [291, 930],
    ],
  ],
  [
    "cs-char-hostage",
    "counter-strike-source",
    "Counter-Strike: Source",
    "https://store.steampowered.com/app/240/CounterStrike_Source/",
    [
      [279, 930],
      [277, 930],
      [280, 930],
      [282, 930],
    ],
  ],
];

export function withModelVariants(entry: Entry): Entry {
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const found = variants.find(
        ([id, gameId]) => id === entry.id && gameId === appearance.gameId,
      );
      if (!found) return appearance;
      const [id, gameId, label, url, sizes] = found;
      const images: MediaAsset[] = sizes.map(([width, height], index) => ({
        src: `/images/entries/${id}-${gameId}-v${index + 1}.webp`,
        alt: `${entry.name}, modelo ${index + 1} de ${sizes.length} en ${label}`,
        width,
        height,
        source: {
          title: `${label} en Steam (archivos del juego)`,
          url,
          kind: "official",
        },
        credit: `Render propio del modelo del juego (${label})`,
        license: "Material del juego © Valve",
      }));
      return {
        ...appearance,
        images: { original: images[0], variants: images },
      };
    }),
  };
}
