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

// Imágenes de los infectados de Left 4 Dead. Con varias, se pasan de una a otra. «approx»: el juego colorea a los
// infectados de la secuela con paletas y el conversor solo lo aproxima
type Kind = "render" | "approx" | "capture";

const infected: [string, string, Kind, [string, number, number][]][] = [
  [
    "l4d-common-infected",
    "left-4-dead",
    "render",
    [
      ["l4d-common-infected-left-4-dead-v1", 434, 930],
      ["l4d-common-infected-left-4-dead-v2", 343, 930],
      ["l4d-common-infected-left-4-dead-v3", 444, 930],
      ["l4d-common-infected-left-4-dead-v4", 598, 930],
    ],
  ],
  [
    "l4d-common-infected",
    "left-4-dead-2",
    "approx",
    [
      ["l4d-common-infected-left-4-dead-2-v1", 438, 930],
      ["l4d-common-infected-left-4-dead-2-v2", 346, 930],
      ["l4d-common-infected-left-4-dead-2-v3", 448, 930],
      ["l4d-common-infected-left-4-dead-2-v4", 343, 930],
      ["l4d-common-infected-left-4-dead-2-v5", 430, 930],
    ],
  ],
  [
    "l4d2-ceda-worker-infected",
    "left-4-dead-2",
    "approx",
    [["l4d2-ceda-worker-infected-left-4-dead-2", 367, 930]],
  ],
  [
    "l4d2-riot-infected",
    "left-4-dead-2",
    "approx",
    [["l4d2-riot-infected-left-4-dead-2", 386, 930]],
  ],
  [
    "l4d2-mud-men",
    "left-4-dead-2",
    "approx",
    [["l4d2-mud-men-left-4-dead-2", 428, 930]],
  ],
  [
    "l4d2-jimmy-gibbs-jr",
    "left-4-dead-2",
    "approx",
    [["l4d2-jimmy-gibbs-jr-left-4-dead-2", 444, 930]],
  ],
  [
    "l4d2-fallen-survivor",
    "left-4-dead-2",
    "approx",
    [["l4d2-fallen-survivor-left-4-dead-2", 432, 930]],
  ],
  [
    "l4d2-clown-infected",
    "left-4-dead-2",
    "capture",
    [["l4d2-clown-infected-left-4-dead-2", 531, 846]],
  ],
  [
    "l4d2-worker-infected",
    "left-4-dead-2",
    "capture",
    [["l4d2-worker-infected-left-4-dead-2", 504, 792]],
  ],
  [
    "l4d-infected-horde",
    "left-4-dead",
    "capture",
    [["l4d-infected-horde-left-4-dead", 1280, 800]],
  ],
  [
    "l4d-infected-horde",
    "left-4-dead-2",
    "capture",
    [["l4d-infected-horde-left-4-dead-2", 1280, 800]],
  ],
];

const credits: Record<Kind, (label: string) => string> = {
  render: (label) => `Render propio del modelo del juego (${label})`,
  approx: (label) =>
    `Render propio del modelo del juego (${label}), con colores aproximados`,
  capture: (label) => `Captura oficial de ${label} en Steam`,
};

const urls: Record<string, [string, string]> = {
  "left-4-dead": [
    "Left 4 Dead",
    "https://store.steampowered.com/app/500/Left_4_Dead/",
  ],
  "left-4-dead-2": [
    "Left 4 Dead 2",
    "https://store.steampowered.com/app/550/Left_4_Dead_2/",
  ],
};

function infectedImages(entry: Entry, gameId: string) {
  const found = infected.find(
    ([id, game]) => id === entry.id && game === gameId,
  );
  if (!found) return undefined;
  const [, , kind, files] = found;
  const [label, url] = urls[gameId];
  const images: MediaAsset[] = files.map(([file, width, height], index) => ({
    src: `/images/entries/${file}.webp`,
    alt:
      files.length > 1
        ? `${entry.name}, modelo ${index + 1} de ${files.length} en ${label}`
        : `${entry.name} en ${label}`,
    width,
    height,
    source: {
      title: `${label} en Steam`,
      url,
      kind: "official",
    },
    credit: credits[kind](label),
    license: "Material del juego © Valve",
  }));
  return {
    original: images[0],
    ...(images.length > 1 && { variants: images }),
  };
}

export function withModelVariants(entry: Entry): Entry {
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const found = variants.find(
        ([id, gameId]) => id === entry.id && gameId === appearance.gameId,
      );
      if (!found) {
        const images = infectedImages(entry, appearance.gameId);
        return images ? { ...appearance, images } : appearance;
      }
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
