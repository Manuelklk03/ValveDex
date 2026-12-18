import type { EngineNote } from "@/domain/engine-note";

// Clave: el nombre de la etapa, que es el del motor (`universe-stages.ts`)
export const engineNotes: Record<string, EngineNote> = {
  GoldSrc: {
    text: "Motor propietario de Valve, una versión muy modificada del motor de Quake de id Software. Debutó en 1998 con Half-Life y movió sus expansiones, Day of Defeat y la serie Counter-Strike.",
    sources: [
      {
        title: "GoldSrc - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/GoldSrc",
        kind: "wiki",
      },
    ],
  },
  Source: {
    text: "Sucede a GoldSrc en 2004 con Half-Life: Source, Counter-Strike: Source y Half-Life 2. Valve lo usó en Team Fortress 2, Counter-Strike: Global Offensive y las series Portal y Left 4 Dead, y lo fue ampliando con ramas nuevas hasta que lo relevó Source 2 en 2015.",
    sources: [
      {
        title: "Source (game engine) - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Source_(game_engine)",
        kind: "wiki",
      },
    ],
  },
  "Source 2": {
    text: "Se anunció en 2015 como sucesor de Source; Dota 2 fue el primer juego que se trasladó a él, ese mismo año. También lo usan Half-Life: Alyx y Counter-Strike 2.",
    sources: [
      {
        title: "Source 2 - Wikipedia (inglés)",
        url: "https://en.wikipedia.org/wiki/Source_2",
        kind: "wiki",
      },
    ],
  },
};
