import type { GameSection } from "@/domain/game-section";

export const gameSections: GameSection[] = [
  {
    id: "lore",
    slug: "lore",
    name: "Lore",
    description: "Historia, contexto y cronología del juego.",
  },
  {
    id: "maps",
    slug: "mapas",
    name: "Mapas",
    description: "Capítulos y localizaciones.",
  },
  {
    id: "weapons",
    slug: "armas",
    name: "Armas",
    description: "Armamento disponible y sus características.",
  },
  {
    id: "characters",
    slug: "personajes",
    name: "Personajes",
    description: "Protagonistas, aliados y otros personajes.",
  },
  {
    id: "enemies",
    slug: "enemigos",
    name: "Enemigos",
    description: "Criaturas y soldados a los que te enfrentas.",
  },
  {
    id: "trivia",
    slug: "curiosidades",
    name: "Curiosidades",
    description: "Datos de desarrollo y detalles poco conocidos.",
  },
  {
    id: "easter-eggs",
    slug: "easter-eggs",
    name: "Easter eggs",
    description: "Secretos y guiños escondidos.",
  },
  {
    id: "modes",
    slug: "modos",
    name: "Modos",
    description: "Modos de juego y sus reglas.",
  },
  {
    id: "teams",
    slug: "equipos",
    name: "Equipos",
    description: "Los bandos que se enfrentan.",
  },
  {
    id: "gloves",
    slug: "guantes",
    name: "Guantes",
    description: "Elige guantes y brazos e inspecciónalos como en el juego.",
  },
  {
    id: "cosmetics",
    slug: "cosmeticos",
    name: "Cosméticos",
    description: "Sombreros de cada clase, con las pinturas del juego.",
  },
  {
    id: "taunts",
    slug: "burlas",
    name: "Burlas",
    description: "Las burlas de las nueve clases, con sus efectos inusuales.",
  },
];
