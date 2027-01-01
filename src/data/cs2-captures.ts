import type { Entry } from "@/domain/entry";
import { steamSources } from "./steam-sources";

// Renders propios de los agentes de Counter-Strike 2 en su pose de reposo, con el fusil que llevan en «En acción».
// Las fichas de bando enseñan el agente de su unidad de serie; el rehén sale de rodillas, como en el juego. [ficha, modelo del agente, ancho, alto]
const captures: [
  entryId: string,
  model: string,
  width: number,
  height: number,
][] = [
  [
    "cs-char-phoenix-connexion",
    "agents/models/tm_phoenix/tm_phoenix",
    697,
    930,
  ],
  ["cs-char-elite-crew", "agents/models/tm_leet/tm_leet_varianta", 702, 930],
  ["cs-char-sas", "agents/models/ctm_sas/ctm_sas", 629, 930],
  ["cs-char-seal-team-6", "agents/models/ctm_st6/ctm_st6_variante", 618, 930],
  ["cs-team-t", "agents/models/tm_phoenix/tm_phoenix", 697, 930],
  ["cs-team-ct", "agents/models/ctm_st6/ctm_st6_variante", 618, 930],
  ["cs-char-hostage", "models/hostage/hostage", 663, 930],
];

export function withCs2Captures(entry: Entry): Entry {
  const found = captures.find(([id]) => id === entry.id);
  if (!found) return entry;
  const [, model, width, height] = found;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) =>
      appearance.gameId === "counter-strike-2" && !appearance.images
        ? {
            ...appearance,
            images: {
              original: {
                src: `/images/entries/${entry.id}-counter-strike-2.webp`,
                alt: `${entry.name}, modelo del juego`,
                width,
                height,
                source: steamSources["counter-strike-2"],
                credit: `Render propio del modelo csgo/${model}.vmdl`,
                license: "Material del juego © Valve",
              },
            },
          }
        : appearance,
    ),
  };
}
