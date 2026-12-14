import type { GameSectionId } from "@/domain/game-section";
import type { SectionPresentation } from "@/domain/section-presentation";

// Qué apartados de qué juegos se consultan de una forma propia (id del juego -> apartado -> presentación).
// Lo que no aparece aquí usa la rejilla de tarjetas de serie. Se amplía juego a juego, y solo cuando la
// forma de consultar nace del contenido de ese apartado (no por poner algo distinto).
export const sectionPresentations: Record<
  string,
  Partial<Record<GameSectionId, SectionPresentation>>
> = {
  // Black Mesa: un expediente por capítulo, con todos sus archivos de mapa
  "half-life": { maps: "chapter-register" },
  // Aperture: un panel por tramo de cámaras de prueba
  portal: { maps: "chamber-panel" },
};
