import { existsSync } from "node:fs";
import path from "node:path";
import type { LineIcon } from "@/data/universe-art";
import type { GameSectionId } from "@/domain/game-section";

// Un glifo de línea por apartado (docs/assets-brief-2.md). Son cuadrados de 1000 px. Mientras Codex no entregue un
// archivo, ese apartado no tiene glifo y la sala usa el dibujo del juego como hasta ahora.
export const SECTION_GLYPH_SIZE = 1000;
export const UNIVERSE_GLYPH_SIZE = 720;
// Planos de mapa por juego (docs/assets-brief-3.md): 1200 × 800 px, solo para los juegos sin captura de mapa. La sala
// los usa únicamente si no tiene miniatura propia: una captura real gana siempre al plano dibujado.
export const MAP_PLAN_SIZE = { width: 1200, height: 800 };

export function getSectionGlyphs(
  sectionIds: GameSectionId[],
  exists: (file: string) => boolean = existsSync,
  gameId?: string,
  universeId?: string,
): Partial<Record<GameSectionId, LineIcon>> {
  const glyphs: Partial<Record<GameSectionId, LineIcon>> = {};
  for (const id of sectionIds) {
    const plan = `/images/maps/plan-${gameId}.webp`;
    if (
      id === "maps" &&
      gameId &&
      exists(path.join(process.cwd(), "public", plan))
    ) {
      glyphs[id] = { src: plan, ...MAP_PLAN_SIZE };
      continue;
    }
    // El glifo de la saga (docs/assets-brief-4.md) gana al genérico
    const own = `/images/glyphs/${universeId}-${id}.webp`;
    const src =
      universeId && exists(path.join(process.cwd(), "public", own))
        ? own
        : `/images/glyphs/section-${id}.webp`;
    if (exists(path.join(process.cwd(), "public", src))) {
      const size = src === own ? UNIVERSE_GLYPH_SIZE : SECTION_GLYPH_SIZE;
      glyphs[id] = { src, width: size, height: size };
    }
  }
  return glyphs;
}
