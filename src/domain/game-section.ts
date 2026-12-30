export type GameSectionId =
  | "lore"
  | "maps"
  | "weapons"
  | "characters"
  | "enemies"
  | "trivia"
  | "easter-eggs"
  // Solo en los juegos multijugador: los modos de juego y los equipos o bandos
  | "modes"
  | "teams"
  | "gloves"
  | "cosmetics"
  | "taunts";

export type GameSection = {
  id: GameSectionId;
  slug: string;
  name: string;
  description: string;
};
