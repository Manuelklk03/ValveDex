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
      [382, 930],
      [382, 930],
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
  [
    "cs-char-hostage",
    "counter-strike-global-offensive",
    "Counter-Strike: Global Offensive",
    "https://store.steampowered.com/app/730/",
    [
      [325, 930],
      [329, 930],
      [329, 930],
      [330, 930],
    ],
  ],
  [
    "cs-char-hostage",
    "counter-strike-condition-zero",
    "Counter-Strike: Condition Zero",
    "https://store.steampowered.com/app/80/CounterStrike_Condition_Zero/",
    [
      [338, 930],
      [337, 930],
      [334, 930],
      [335, 930],
    ],
  ],
];

// Renders sueltos y capturas oficiales que no salen de un solo modelo. Con varias, se pasan de una a otra
type Kind = "render" | "capture" | "art";

const listed: [string, string, Kind, [string, number, number][]][] = [
  [
    "l4d2-ceda-worker-infected",
    "left-4-dead-2",
    "render",
    [["l4d2-ceda-worker-infected-left-4-dead-2", 398, 930]],
  ],
  [
    "portal-character-cave-johnson",
    "portal-2",
    "art",
    [
      ["portal-character-cave-johnson-portal-2-v1", 548, 720],
      ["portal-character-cave-johnson-portal-2-v2", 548, 720],
      ["portal-character-cave-johnson-portal-2-v3", 548, 720],
      ["portal-character-cave-johnson-portal-2-v4", 548, 720],
    ],
  ],
  [
    "portal-character-caroline",
    "portal-2",
    "art",
    [["portal-character-caroline-portal-2", 250, 420]],
  ],
  [
    "portal-character-wheatley",
    "portal-2",
    "capture",
    [["portal-character-wheatley-portal-2", 998, 1080]],
  ],
  [
    "portal-character-glados",
    "portal-2",
    "capture",
    [["portal-character-glados-portal-2", 653, 670]],
  ],
  [
    "l4d-common-infected",
    "left-4-dead",
    "render",
    [
      ["l4d-common-infected-left-4-dead-v1", 434, 930],
      ["l4d-common-infected-left-4-dead-v2", 515, 930],
      ["l4d-common-infected-left-4-dead-v3", 444, 930],
      ["l4d-common-infected-left-4-dead-v4", 598, 930],
    ],
  ],
  [
    "l4d-common-infected",
    "left-4-dead-2",
    "render",
    [
      ["l4d-common-infected-left-4-dead-2-v1", 435, 930],
      ["l4d-common-infected-left-4-dead-2-v2", 419, 930],
      ["l4d-common-infected-left-4-dead-2-v3", 430, 930],
      ["l4d-common-infected-left-4-dead-2-v4", 427, 930],
    ],
  ],
  [
    "l4d2-clown-infected",
    "left-4-dead-2",
    "render",
    [["l4d2-clown-infected-left-4-dead-2", 423, 930]],
  ],
  [
    "l4d2-worker-infected",
    "left-4-dead-2",
    "render",
    [["l4d2-worker-infected-left-4-dead-2", 418, 930]],
  ],
  [
    "l4d-infected-horde",
    "left-4-dead",
    "capture",
    [["l4d-infected-horde-left-4-dead", 710, 620]],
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
  art: (label) => `Retrato pintado que aparece en ${label}`,
  capture: (label) => `Captura oficial de ${label} en Steam`,
};

const urls: Record<string, [string, string]> = {
  "portal-2": ["Portal 2", "https://store.steampowered.com/app/620/Portal_2/"],
  "left-4-dead": [
    "Left 4 Dead",
    "https://store.steampowered.com/app/500/Left_4_Dead/",
  ],
  "left-4-dead-2": [
    "Left 4 Dead 2",
    "https://store.steampowered.com/app/550/Left_4_Dead_2/",
  ],
};

function listedImages(entry: Entry, gameId: string) {
  const found = listed.find(([id, game]) => id === entry.id && game === gameId);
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
        const images = listedImages(entry, appearance.gameId);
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
