import type { Entry } from "@/domain/entry";
import { steamSources } from "./steam-sources";

// Guantes de Global Offensive que se pueden probar en 3D. Las pinturas vuelven cuando se puedan ver puestas. © Valve
export const gloveEntry: Entry = {
  id: "cs-weapon-gloves",
  slug: "guantes",
  name: "Guantes",
  category: "gloves",
  summary:
    "Objeto cosmético de Global Offensive: cambia los guantes que ves en primera persona y no afecta a la partida. Hay varios modelos, cada uno con sus propias pinturas.",
  appearances: [
    {
      gameId: "counter-strike-global-offensive",
      images: {
        original: {
          src: "/images/gloves/models/glove-fingerless.webp",
          alt: "Unos guantes sin dedos de Counter-Strike",
          width: 200,
          height: 160,
          source: steamSources["counter-strike-global-offensive"],
          credit: "Render propio del modelo del juego",
          license: "Material del juego © Valve",
        },
      },
    },
  ],
  sources: [steamSources["counter-strike-global-offensive"]],
};
