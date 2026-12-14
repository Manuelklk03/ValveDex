import { sectionPresentations } from "@/data/section-presentations";
import type { GameSectionId } from "@/domain/game-section";
import type { SectionPresentation } from "@/domain/section-presentation";

// Presentación propia del apartado de un juego, o undefined si usa la rejilla de serie
export function getSectionPresentation(
  gameId: string,
  sectionId: GameSectionId,
): SectionPresentation | undefined {
  return sectionPresentations[gameId]?.[sectionId];
}
