// Presentación propia de un apartado: cómo se consulta en vez de la rejilla de tarjetas de serie.
// Cada valor lo pinta un componente de src/features/games/components (el registro está en
// src/data/section-presentations.ts).
//
// - "chapter-register": registro de incidentes por capítulos (Half-Life 1). Consume fichas de mapas.
// - "chamber-panel": panel de cámaras de Aperture (Portal). Consume fichas de mapas.
export type SectionPresentation = "chapter-register" | "chamber-panel";
