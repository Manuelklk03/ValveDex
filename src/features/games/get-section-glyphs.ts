import { existsSync } from "node:fs";
import path from "node:path";
import type { LineIcon } from "@/data/universe-art";
import type { GameSectionId } from "@/domain/game-section";

// Un glifo de línea por apartado (docs/assets-brief-2.md). Son cuadrados de 1000 px. Mientras Codex no entregue un
// archivo, ese apartado no tiene glifo y la sala usa el dibujo del juego como hasta ahora.
export const SECTION_GLYPH_SIZE = 1000;

export function getSectionGlyphs(
  sectionIds: GameSectionId[],
  exists: (file: string) => boolean = existsSync,
): Partial<Record<GameSectionId, LineIcon>> {
  const glyphs: Partial<Record<GameSectionId, LineIcon>> = {};
  for (const id of sectionIds) {
    const src = `/images/glyphs/section-${id}.webp`;
    if (exists(path.join(process.cwd(), "public", src))) {
      glyphs[id] = {
        src,
        width: SECTION_GLYPH_SIZE,
        height: SECTION_GLYPH_SIZE,
      };
    }
  }
  return glyphs;
}
