// Tipos del sistema de temas multinivel de ValveDex. Los valores viven en src/data/themes.ts y
// se combinan con resolveTheme (src/features/theme/resolve-theme.ts).

// Colores base de una página: los que cada nivel puede sobrescribir
export type ThemeColors = {
  background: string;
  foreground: string;
  surface: string;
  border: string;
  muted: string;
  accent: string;
};

// Luz del juego (acento sobre superficies oscuras) y suelo de su cabecera de mundo
export type WorldTheme = {
  light: string;
  floor: string;
};

// Salas del hub: oscuras por defecto, de panel claro (Aperture) o de cartel (Mann Co.)
export type RoomsTone = "light" | "poster";

// Cabecera por apartado: sobre fondo oscuro o claro
export type BannerTone = "dark" | "light";

export type UniverseThemeDef = {
  // Hub, apartados y fichas del universo son un «mundo»
  world?: boolean;
  // Cabecera propia por apartado y su tono; sin valor, usa la cabecera de mundo
  banner?: BannerTone;
  rooms?: RoomsTone;
};

export type GameThemeDef = {
  // Sin colores propios, el juego hereda los de su universo
  colors?: ThemeColors;
  world?: Partial<WorldTheme>;
  rooms?: RoomsTone;
  banner?: BannerTone;
};

// Tema ya combinado de una página
export type ResolvedTheme = {
  colors: ThemeColors;
  // Solo en universos con mundo
  world?: WorldTheme;
  rooms?: RoomsTone;
  // Solo si el apartado usa cabecera propia
  banner?: BannerTone;
};
