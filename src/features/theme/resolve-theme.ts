import type { CSSProperties } from "react";
import type { GameSectionId } from "@/domain/game-section";
import type { ResolvedTheme, WorldTheme } from "@/domain/theme";
import { universePalettes } from "@/data/universe-palettes";
import {
  defaultWorld,
  gameThemes,
  sectionThemes,
  universeThemes,
} from "@/data/themes";

type ThemeTarget = {
  universeId: string;
  gameId?: string;
  sectionId?: GameSectionId;
};

// Resuelve el tema de una página: universo -> juego -> apartado. Cada nivel sobrescribe al anterior
// y lo que no define lo hereda; no devuelve nada que ningún nivel haya decidido.
export function resolveTheme({
  universeId,
  gameId,
  sectionId,
}: ThemeTarget): ResolvedTheme {
  const palette = universePalettes[universeId];
  const universe = universeThemes[universeId];
  const game = gameId ? gameThemes[gameId] : undefined;
  const section = sectionId ? sectionThemes[sectionId] : undefined;

  const world: WorldTheme | undefined = universe?.world
    ? { ...defaultWorld, ...game?.world }
    : undefined;

  return {
    colors: game?.colors ?? {
      background: palette.background,
      foreground: palette.foreground,
      surface: palette.surface,
      border: palette.border,
      muted: palette.muted,
      accent: palette.accent,
    },
    world,
    rooms: game?.rooms ?? universe?.rooms,
    banner:
      section?.banner === false
        ? undefined
        : (game?.banner ?? universe?.banner),
  };
}

// Un universo es un «mundo» si su tema lo declara
export function isWorldUniverse(universeId: string) {
  return Boolean(universeThemes[universeId]?.world);
}

// La luz y el suelo del mundo como variables CSS de la página (las usa world-theme.module.css)
export function worldStyle(world: WorldTheme | undefined) {
  return world
    ? ({
        "--world-light": world.light,
        "--world-floor": world.floor,
      } as CSSProperties)
    : undefined;
}
