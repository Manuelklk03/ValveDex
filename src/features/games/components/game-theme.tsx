import type { CSSProperties, ReactNode } from "react";
import { ChromeSync } from "@/components/ui/chrome-sync";
import { gameThemes } from "@/data/themes";
import styles from "./game-theme.module.css";

type GameThemeProps = {
  gameId?: string;
  children: ReactNode;
};

export function GameTheme({ gameId, children }: GameThemeProps) {
  const themeClass = gameId ? styles[`game-theme--${gameId}`] : undefined;

  const className = themeClass
    ? `${styles["game-theme"]} ${themeClass}`
    : styles["game-theme"];

  // Los colores del juego salen del registro de temas; sin ellos hereda los del universo
  const colors = gameId ? gameThemes[gameId]?.colors : undefined;
  const style = colors
    ? ({
        "--background": colors.background,
        "--foreground": colors.foreground,
        "--surface": colors.surface,
        "--border": colors.border,
        "--muted": colors.muted,
        "--accent": colors.accent,
      } as CSSProperties)
    : undefined;

  return (
    <div className={className} style={style} data-chrome-theme>
      <ChromeSync />
      {children}
    </div>
  );
}
