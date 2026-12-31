import type { Entry } from "@/domain/entry";
import { steamSources } from "./steam-sources";

// Cartelera de cada campaña de Left 4 Dead: la pantalla de carga del juego, recortada al póster
const posters: [entryId: string, gameId: string][] = [
  ["l4d-crash-course", "left-4-dead"],
  ["l4d-death-toll", "left-4-dead"],
  ["l4d-dead-air", "left-4-dead"],
  ["l4d-blood-harvest", "left-4-dead"],
  ["l4d-the-sacrifice", "left-4-dead"],
  ["l4d-no-mercy", "left-4-dead"],
  ["l4d2-dead-center", "left-4-dead-2"],
  ["l4d2-hard-rain", "left-4-dead-2"],
  ["l4d2-the-passing", "left-4-dead-2"],
  ["l4d2-dark-carnival", "left-4-dead-2"],
  ["l4d2-swamp-fever", "left-4-dead-2"],
  ["l4d2-the-parish", "left-4-dead-2"],
  ["l4d2-the-sacrifice", "left-4-dead-2"],
  ["l4d2-crash-course", "left-4-dead-2"],
  ["l4d2-death-toll", "left-4-dead-2"],
  ["l4d2-dead-air", "left-4-dead-2"],
  ["l4d2-blood-harvest", "left-4-dead-2"],
  ["l4d2-cold-stream", "left-4-dead-2"],
  ["l4d2-the-last-stand", "left-4-dead-2"],
  ["l4d2-no-mercy", "left-4-dead-2"],
];

export function withCampaignPosters(entry: Entry): Entry {
  if (!posters.some(([id]) => id === entry.id)) return entry;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) =>
      posters.some(
        ([id, game]) => id === entry.id && game === appearance.gameId,
      )
        ? {
            ...appearance,
            images: {
              original: {
                src: `/images/campaigns/${entry.id}.webp`,
                alt: `Cartelera de la campaña ${entry.name}`,
                width: 600,
                height: 900,
                source: steamSources[appearance.gameId],
                credit: "Cartelera de la pantalla de carga del juego",
                license: "Material del juego © Valve",
              },
            },
          }
        : appearance,
    ),
  };
}
