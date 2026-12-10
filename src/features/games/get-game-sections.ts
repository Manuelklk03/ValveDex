import { gameSections } from "@/data/game-sections";
import { gameSectionLayouts } from "@/data/game-section-layouts";

import type { GameSection, GameSectionId } from "@/domain/game-section";

// Los apartados de serie, los de Half-Life: los juegos por equipos y de modos tienen su propia lista
const defaultSectionIds: GameSectionId[] = [
  "lore",
  "maps",
  "weapons",
  "characters",
  "enemies",
  "trivia",
  "easter-eggs",
];

// Sin juego, todos los apartados que existen (para el buscador y /explorar); con juego, los suyos, en su orden y
// con sus nombres
export function getGameSections(gameId?: string): GameSection[] {
  if (!gameId) return [...gameSections];

  const layout = gameSectionLayouts[gameId];
  const items = layout ?? defaultSectionIds.map((id) => ({ id }));

  return items.flatMap((item) => {
    const base = gameSections.find((section) => section.id === item.id);
    return base
      ? [
          {
            ...base,
            name: item.name ?? base.name,
            description: item.description ?? base.description,
          },
        ]
      : [];
  });
}

export function getGameSectionBySlug(
  slug: string,
  gameId?: string,
): GameSection | undefined {
  return getGameSections(gameId).find((section) => section.slug === slug);
}

export function getGameSectionById(
  id: GameSectionId,
  gameId?: string,
): GameSection | undefined {
  return getGameSections(gameId).find((section) => section.id === id);
}
