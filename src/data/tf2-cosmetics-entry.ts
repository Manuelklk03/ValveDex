import type { Entry } from "@/domain/entry";
import { steamSources } from "./steam-sources";
import { tf2Cosmetics } from "./tf2-cosmetics";

// Burlas de las nueve clases. © Valve
export const tauntsEntry: Entry = {
  id: "tf-taunts",
  slug: "burlas",
  name: "Burlas",
  category: "taunts",
  summary:
    "Gestos y bailes que los mercenarios hacen a voluntad durante la partida. Algunos se juegan entre dos.",
  appearances: [
    {
      gameId: "team-fortress-2",
      images: {
        original: {
          src: "/images/tf2-taunts/cover.webp",
          alt: "Tres mercenarios de Team Fortress 2",
          width: 900,
          height: 500,
          source: steamSources["team-fortress-2"],
          credit: "Render propio del modelo del juego",
          license: "Material del juego © Valve",
        },
      },
    },
  ],
  sources: [steamSources["team-fortress-2"]],
};

// Sombreros de Team Fortress 2 que se pueden probar en 3D. © Valve
export const cosmeticsEntry: Entry = {
  id: "tf-cosmetics",
  slug: "cosmeticos",
  name: "Cosméticos",
  category: "cosmetics",
  summary:
    "Sombreros de Team Fortress 2: cambian el aspecto de cada clase sin afectar a la partida. Muchos se pueden pintar con las latas de pintura del juego.",
  appearances: [
    {
      gameId: "team-fortress-2",
      images: {
        original: {
          src: `/images/tf2-cosmetics/${tf2Cosmetics[0][0]}.webp`,
          alt: "Un sombrero de Team Fortress 2",
          width: 400,
          height: 300,
          source: steamSources["team-fortress-2"],
          credit: "Render propio del modelo del juego",
          license: "Material del juego © Valve",
        },
      },
    },
  ],
  sources: [steamSources["team-fortress-2"]],
};
