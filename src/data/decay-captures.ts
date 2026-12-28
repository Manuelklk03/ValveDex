import type { Entry } from "@/domain/entry";

// Renders propios de los modelos del port de fans para PC de Half-Life: Decay (2008): el original solo salió en
// PlayStation 2. [ficha, modelo, ancho, alto]
const captures: [string, string, number, number][] = [
  ["decay-gina-cross", "player/dm_gina/dm_gina", 323, 930],
  ["decay-colette-green", "player/dm_colette/dm_colette", 331, 930],
  ["decay-richard-keller", "wheelchair_sci", 507, 770],
  ["rosenberg", "scientist_rosenberg", 279, 930],
  ["holographic-assistant", "holo", 259, 930],
  ["decay-x-8973-r-4913", "player/dm_slave/dm_slave", 464, 680],
];

export function withDecayCaptures(entry: Entry): Entry {
  const row = captures.find(([id]) => id === entry.id);
  if (!row) return entry;
  const [, model, width, height] = row;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) =>
      appearance.gameId === "half-life-decay"
        ? {
            ...appearance,
            images: {
              original: {
                src: `/images/entries/${entry.id}-half-life-decay.webp`,
                alt: `${entry.name}, con el modelo del port para PC`,
                width,
                height,
                source: {
                  title: "Half-Life: Decay, port de fans para PC (ModDB)",
                  url: "https://www.moddb.com/games/half-life-decay/downloads",
                  kind: "community",
                },
                credit: `Render propio del modelo decay/models/${model}.mdl del port de fans para PC, no de la versión de PlayStation 2`,
                license: "Material del juego © Valve",
              },
            },
          }
        : appearance,
    ),
  };
}
