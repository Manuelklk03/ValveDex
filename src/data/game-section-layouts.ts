// Apartados de cada juego: cuáles tiene, en qué orden y cómo los llama. Un juego sin entrada usa los de serie
// (lore, mapas, armas, personajes, enemigos, curiosidades y easter eggs, como los de Half-Life). Los juegos por
// equipos y de modos de juego se cuentan distinto: en Team Fortress hay equipos, clases y modos; en Counter-Strike,
// bandos y unidades; en Left 4 Dead, supervivientes e infectados. El slug de cada apartado no cambia (lo fija su id).

import type { GameSectionId } from "@/domain/game-section";

export type SectionLayoutItem = {
  id: GameSectionId;
  // Nombre y descripción propios de este juego; sin ellos, los del apartado de serie
  name?: string;
  description?: string;
};

const lore: SectionLayoutItem = { id: "lore" };
const trivia: SectionLayoutItem = { id: "trivia" };
const easterEggs: SectionLayoutItem = { id: "easter-eggs" };

const teamFortress = (includeEnemies: boolean): SectionLayoutItem[] => [
  lore,
  {
    id: "teams",
    name: "Equipos",
    description: "Elige equipo y conoce sus clases y personajes.",
  },
  // Sin apartado de clases: cada mercenario y personaje sale en la página de su equipo
  {
    id: "weapons",
    name: "Armas",
    description: "Armas, herramientas y equipo de cada clase.",
  },
  { id: "maps", name: "Mapas", description: "Mapas y modos en que se juegan." },
  {
    id: "modes",
    name: "Modos",
    description: "Modos de juego y sus reglas.",
  },
  ...(includeEnemies
    ? [
        {
          id: "enemies" as const,
          name: "Enemigos",
          description: "Robots, jefes y criaturas ajenas a los equipos.",
        },
      ]
    : []),
  trivia,
  easterEggs,
];

const counterStrike = (
  unitsName: string,
  includeEnemies: boolean,
): SectionLayoutItem[] => [
  lore,
  {
    id: "teams",
    name: "Bandos",
    description: "Terroristas y antiterroristas.",
  },
  {
    id: "characters",
    name: unitsName,
    description: "Las unidades de cada bando y los rehenes.",
  },
  {
    id: "weapons",
    name: "Armas",
    description: "Armas y equipo de la tienda de compras.",
  },
  { id: "maps", name: "Mapas", description: "Mapas oficiales del juego." },
  {
    id: "modes",
    name: "Modos",
    description: "Desactivación, rehenes y demás modos de juego.",
  },
  ...(includeEnemies
    ? [
        {
          id: "enemies" as const,
          name: "Bots",
          description: "Los enemigos controlados por el juego.",
        },
      ]
    : []),
  trivia,
  easterEggs,
];

// Deleted Scenes es la campaña para un jugador de Condition Zero: misiones, no equipos ni modos de partida
const deletedScenes: SectionLayoutItem[] = [
  lore,
  {
    id: "maps",
    name: "Misiones",
    description: "Las misiones de la campaña y sus mapas.",
  },
  {
    id: "weapons",
    name: "Armas y equipo",
    description: "Armas y utensilios que se usan en las misiones.",
  },
  {
    id: "characters",
    name: "Escuadra y facciones",
    description:
      "Las unidades que juegas y las facciones que se enfrentan a ellas.",
  },
  {
    id: "enemies",
    name: "Amenazas",
    description: "Los enemigos propios de la campaña.",
  },
  trivia,
  easterEggs,
];
const left4Dead: SectionLayoutItem[] = [
  lore,
  {
    id: "characters",
    name: "Supervivientes",
    description: "Los cuatro supervivientes y quienes los acompañan.",
  },
  {
    id: "enemies",
    name: "Infectados",
    description: "Infectados comunes, especiales y jefes.",
  },
  {
    id: "weapons",
    name: "Armas",
    description: "Armas de fuego, cuerpo a cuerpo y objetos.",
  },
  {
    id: "maps",
    name: "Campañas",
    description: "Campañas y capítulos de cada una.",
  },
  {
    id: "modes",
    name: "Modos",
    description: "Campaña, Versus, Supervivencia y demás modos.",
  },
  trivia,
  easterEggs,
];

// Sin easter eggs documentados con fuente, el juego no tiene el apartado
const withoutEasterEggs = (items: SectionLayoutItem[]) =>
  items.filter((item) => item !== easterEggs);

export const gameSectionLayouts: Record<string, SectionLayoutItem[]> = {
  "team-fortress-classic": withoutEasterEggs(teamFortress(false)),
  "team-fortress-2": teamFortress(true).flatMap((item) =>
    item.id === "weapons"
      ? [item, { id: "cosmetics" }, { id: "taunts" }]
      : [item],
  ),
  "left-4-dead": withoutEasterEggs(left4Dead),
  "half-life-dreamcast": [
    lore,
    { id: "maps" },
    { id: "weapons" },
    { id: "characters" },
    { id: "enemies" },
    trivia,
  ],
  "left-4-dead-2": left4Dead,
  "counter-strike": counterStrike("Unidades", false),
  "counter-strike-source": counterStrike("Unidades", false),
  // Los guantes se eligen desde Global Offensive; CS2 tendrá su apartado cuando sus modelos se puedan ver
  "counter-strike-global-offensive": counterStrike("Unidades", false).flatMap(
    (item) => (item.id === "weapons" ? [item, { id: "gloves" }] : [item]),
  ),
  "counter-strike-2": counterStrike("Operadores", false).flatMap((item) =>
    item.id === "weapons" ? [item, { id: "gloves" }] : [item],
  ),
  "counter-strike-condition-zero": counterStrike("Unidades", true),
  "counter-strike-condition-zero-deleted-scenes": deletedScenes,
};
