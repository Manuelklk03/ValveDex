import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Modos de juego de Counter-Strike. Fuente: Wikipedia (apartados de jugabilidad de cada juego). Los objetivos
// de bomba y rehenes son de toda la serie; los modos de partida rápida y competitivos, de Global Offensive y 2.
function wikipedia(page: string, title: string): Source {
  return {
    title: `${title} - Wikipedia`,
    url: `https://en.wikipedia.org/wiki/${page}`,
    kind: "wiki",
  };
}

const cs = wikipedia(
  "Counter-Strike_(video_game)",
  "Counter-Strike (video game)",
);
const css = wikipedia("Counter-Strike:_Source", "Counter-Strike: Source");
const cz = wikipedia(
  "Counter-Strike:_Condition_Zero",
  "Counter-Strike: Condition Zero",
);
const csgo = wikipedia(
  "Counter-Strike:_Global_Offensive",
  "Counter-Strike: Global Offensive",
);
const cs2 = wikipedia("Counter-Strike_2", "Counter-Strike 2");

const ids = {
  cs: "counter-strike",
  css: "counter-strike-source",
  cz: "counter-strike-condition-zero",
  csgo: "counter-strike-global-offensive",
  cs2: "counter-strike-2",
} as const;

function appearances(...keys: (keyof typeof ids)[]) {
  return keys.map((key) => ({ gameId: ids[key] }));
}

export const counterStrikeModes: Entry[] = [
  {
    id: "cs-mode-bomb-defusal",
    slug: "modo-desactivacion-de-bomba",
    name: "Desactivación de bomba",
    category: "modes",
    summary:
      "El objetivo principal de la serie: los Terroristas deben plantar la bomba en uno de los puntos de bomba del mapa y hacerla estallar; los Antiterroristas ganan si la desactivan o si se acaba el tiempo sin que se plante. En Counter-Strike 2 es la base de casi todo el juego.",
    notes: [
      "Los mapas de este modo empiezan por el prefijo «de_», como de_dust2.",
      "El equipo Terrorista empieza la ronda con la bomba. Si un equipo es eliminado antes de plantarla o de que termine la ronda, gana el otro.",
    ],
    appearances: appearances("cs", "css", "cz", "csgo", "cs2"),
    sources: [cs, css, cz, csgo, cs2],
  },
  {
    id: "cs-mode-hostage-rescue",
    slug: "modo-rescate-de-rehenes",
    name: "Rescate de rehenes",
    category: "modes",
    summary:
      "Los rehenes, personajes no jugables, esperan cerca de la zona de aparición de los Terroristas. Los Antiterroristas deben recogerlos y llevarlos a una zona de rescate; los Terroristas ganan si se acaba el tiempo.",
    notes: [
      "Los mapas de este modo empiezan por el prefijo «cs_», como cs_office.",
      "Matar a un rehén o a un compañero se castiga con una multa de dinero.",
    ],
    appearances: appearances("cs", "css", "cz", "csgo", "cs2"),
    sources: [cs, css, cz, csgo, cs2],
  },
  {
    id: "cs-mode-assassination",
    slug: "modo-asesinato",
    name: "Asesinato",
    category: "modes",
    summary:
      "Uno de los Antiterroristas es el VIP, armado solo con su pistola. Los Antiterroristas ganan si el VIP llega a la zona de extracción antes de que acabe el tiempo o si mueren todos los Terroristas; los Terroristas ganan si el VIP muere o se agota el tiempo.",
    notes: [
      "Los mapas de este modo empiezan por el prefijo «as_».",
      "El VIP lleva 200 de blindaje, se mueve un 150 % más rápido y tiene un aspecto propio para que se le reconozca.",
      "No puede recoger armas del suelo, salvo la suya.",
    ],
    appearances: appearances("cs"),
    sources: [cs],
  },
  {
    id: "cs-mode-competitive",
    slug: "modo-competitivo",
    name: "Competitivo",
    category: "modes",
    summary:
      "Modo emparejado principal de Global Offensive y de Counter-Strike 2. En Counter-Strike 2 sigue el sistema de Global Offensive, con el rango calculado por cada mapa.",
    appearances: appearances("csgo", "cs2"),
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-premier",
    slug: "modo-premier",
    name: "Premier",
    category: "modes",
    summary:
      "Modo emparejado oficial, junto al Competitivo, presente en Global Offensive y en Counter-Strike 2.",
    appearances: [
      {
        gameId: ids.csgo,
        summary:
          "Modo emparejado oficial de Global Offensive: su Wikipedia lo cita junto al Competitivo y al de Pareja como uno de los modos con estadísticas detalladas de partida.",
      },
      {
        gameId: ids.cs2,
        summary:
          "Parecido al Competitivo, pero con una selección de siete mapas con votación y vetos, y una puntuación numérica basada en el rendimiento en vez de los dieciocho rangos de Global Offensive.",
      },
    ],
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-wingman",
    slug: "modo-pareja",
    name: "Pareja (Wingman)",
    category: "modes",
    summary:
      "Desactivación de bomba de dos contra dos, con un solo punto de bomba. La partida termina cuando un equipo gana nueve rondas.",
    appearances: appearances("csgo", "cs2"),
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-casual",
    slug: "modo-casual",
    name: "Casual",
    category: "modes",
    summary:
      "Otra variante de desactivación de bomba, sin sistema de rangos y con más jugadores por equipo.",
    appearances: appearances("csgo", "cs2"),
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-deathmatch",
    slug: "modo-combate-a-muerte",
    name: "Combate a muerte",
    category: "modes",
    summary:
      "Sin objetivo en el mapa: los jugadores intentan conseguir más bajas antes de que acabe la partida.",
    appearances: appearances("csgo", "cs2"),
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-arms-race",
    slug: "modo-carrera-armamentistica",
    name: "Carrera armamentística",
    category: "modes",
    summary:
      "Sin dinero ni menú de compra: cada baja da un arma nueva, cada vez menos potente y más difícil. Gana el primero que consiga una baja con todas, la última con cuchillo.",
    appearances: [
      { gameId: ids.csgo },
      {
        gameId: ids.cs2,
        summary:
          "Counter-Strike 2 la retiró al salir, pero su lista actual de modos adicionales la incluye de nuevo: sin dinero ni menú de compra, cada baja da un arma nueva y gana quien consigue una baja con todas, la última con cuchillo.",
      },
    ],
    sources: [csgo, cs2],
  },
  {
    id: "cs-mode-retakes",
    slug: "modo-reconquista",
    name: "Reconquista (Retakes)",
    category: "modes",
    summary:
      "Variante de desactivación de bomba de Counter-Strike 2: tres Terroristas defienden un punto de bomba activo contra cuatro Antiterroristas. Gana el primer equipo que llegue a ocho rondas.",
    appearances: appearances("cs2"),
    sources: [cs2],
  },
  {
    id: "cs-mode-rush",
    slug: "modo-rush",
    name: "Rush",
    category: "modes",
    summary:
      "Dos equipos de tres, en un mapa elegido al azar, que deben tomar el control de una pequeña torre del mapa.",
    appearances: appearances("cs2"),
    sources: [cs2],
  },
];
