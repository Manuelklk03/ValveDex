import type { Entry } from "@/domain/entry";
import { steamSources } from "./steam-sources";

// Icono de cada modo en el menú principal de Left 4 Dead 2. El primer juego no trae los suyos
const modes = [
  "l4d-mode-campaign",
  "l4d-versus-mode",
  "l4d-survival-mode",
  "l4d2-scavenge-mode",
  "l4d2-realism-mode",
  "l4d2-mutations",
];

export function withModeIcons(entry: Entry): Entry {
  if (!modes.includes(entry.id)) return entry;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) =>
      appearance.gameId === "left-4-dead-2"
        ? {
            ...appearance,
            images: {
              original: {
                src: `/images/modes/${entry.id}.webp`,
                alt: `Icono del modo ${entry.name}`,
                width: 256,
                height: 256,
                source: steamSources["left-4-dead-2"],
                credit: "Icono del menú principal del juego",
                license: "Material del juego © Valve",
              },
            },
          }
        : appearance,
    ),
  };
}
