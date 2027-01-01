import type { Entry } from "@/domain/entry";
import { modeImageList } from "./mode-image-list";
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

// Team Fortress 2 y Counter-Strike traen sus propias imágenes de modo
export function withModeIcons(entry: Entry): Entry {
  if (entry.category !== "modes") return entry;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const own = modeImageList.find(
        ([id, game]) => id === entry.id && game === appearance.gameId,
      );
      const fromL4d2 =
        appearance.gameId === "left-4-dead-2" && modes.includes(entry.id);
      if (!own && !fromL4d2) return appearance;
      return {
        ...appearance,
        images: {
          original: {
            src: own
              ? `/images/modes/${entry.id}-${appearance.gameId}.webp`
              : `/images/modes/${entry.id}.webp`,
            alt: `Icono del modo ${entry.name}`,
            width: own ? own[2] : 256,
            height: own ? own[3] : 256,
            source: steamSources[appearance.gameId],
            credit: "Icono del menú principal del juego",
            license: "Material del juego © Valve",
          },
        },
      };
    }),
  };
}
