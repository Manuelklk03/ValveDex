// Registro de temas de ValveDex: la única fuente de la identidad visual de cada nivel.
// Resolución (de lo general a lo particular; cada nivel sobrescribe al anterior):
//   global -> universo -> juego -> apartado -> detalle de ficha
// Lo que un nivel no define lo hereda del de arriba. Lo lee resolveTheme (src/features/theme).

import type {
  GameThemeDef,
  UniverseThemeDef,
  WorldTheme,
} from "@/domain/theme";

// Luz y suelo de serie de los mundos (los de Half-Life 1): el suelo se pinta con la luz del juego
export const defaultWorld: WorldTheme = {
  light: "#f39a2e",
  floor:
    "repeating-linear-gradient(-45deg, var(--world-light) 0 0.75rem, #0b0a08 0.75rem 1.5rem)",
};

// Qué universos son un «mundo» (cabecera con el material del juego, salas y piezas) y cómo
export const universeThemes: Record<string, UniverseThemeDef> = {
  "half-life": { world: true, banner: "dark" },
  // Portal es Aperture: cabeceras de apartado con paneles blancos
  portal: { world: true, banner: "light" },
  "team-fortress": { world: true },
  "left-4-dead": { world: true },
};

// Apartados que se salen de la regla de su universo
export const sectionThemes: Record<string, { banner: false }> = {
  // El lore tiene su propia página, sin cabecera de apartado
  lore: { banner: false },
};

// Identidad de cada juego por id: colores propios (si no, hereda los del universo) y, en los mundos, su luz y su suelo
export const gameThemes: Record<string, GameThemeDef> = {
  "half-life": {
    world: { light: "#f39a2e" },
  },
  "half-life-opposing-force": {
    colors: {
      background: "#1b2214",
      foreground: "#e6ebd6",
      surface: "#252e1c",
      border: "#3e4a32",
      muted: "#b2bc9d",
      accent: "#9bd23c",
    },
    world: {
      light: "#9bd23c",
      floor:
        "repeating-linear-gradient(45deg, var(--world-light) 0 0.5rem, #0a0d07 0.5rem 1rem)",
    },
  },
  "half-life-blue-shift": {
    colors: {
      background: "#0e1320",
      foreground: "#e0e6f3",
      surface: "#161d2e",
      border: "#2b3651",
      muted: "#a5b0c9",
      accent: "#8a8aff",
    },
    world: { light: "#8a8aff" },
  },
  "half-life-decay": {
    colors: {
      background: "#12141c",
      foreground: "#e8e9f0",
      surface: "#1a1d28",
      border: "#2c3042",
      muted: "#a3a7bd",
      accent: "#ff8a4c",
    },
    world: {
      light: "#b79cf0",
      floor:
        "repeating-linear-gradient(90deg, var(--world-light) 0 2px, transparent 2px 0.875rem)",
    },
  },
  "half-life-2": {
    colors: {
      background: "#1b1f1d",
      foreground: "#ecebe4",
      surface: "#252a27",
      border: "#3a403c",
      muted: "#b6b8ae",
      accent: "#f28a1b",
    },
    world: { light: "#f28a1b" },
  },
  "half-life-2-episode-one": {
    colors: {
      background: "#151a20",
      foreground: "#e3eaef",
      surface: "#1d232a",
      border: "#323c46",
      muted: "#a6b3bd",
      accent: "#8fd0e6",
    },
    world: {
      light: "#8fd0e6",
      floor:
        "repeating-linear-gradient(90deg, var(--world-light) 0 2.5rem, #070d10 2.5rem 3rem)",
    },
  },
  "half-life-2-episode-two": {
    colors: {
      background: "#141d17",
      foreground: "#e8ece4",
      surface: "#1d2a21",
      border: "#33443a",
      muted: "#a9b8ac",
      accent: "#7cc46f",
    },
    world: { light: "#6fcf7a" },
  },
  "half-life-alyx": {
    colors: {
      background: "#12171c",
      foreground: "#e8ecf0",
      surface: "#191f27",
      border: "#2d3a47",
      muted: "#8a9bb8",
      accent: "#00d4ff",
    },
    world: {
      light: "#00d4ff",
      floor:
        "repeating-linear-gradient(-45deg, #ffcc00 0 0.75rem, #0a0e12 0.75rem 1.5rem)",
    },
  },
  portal: {
    colors: {
      background: "#0e151c",
      foreground: "#e9eef2",
      surface: "#151e27",
      border: "#2a3947",
      muted: "#9fb0bf",
      accent: "#3fa9f5",
    },
    world: {
      light: "#ff9a1f",
      floor: "linear-gradient(90deg, #ff9a1f 0 50%, #3fa9f5 50% 100%)",
    },
    rooms: "light",
  },
  "portal-2": {
    colors: {
      background: "#101a1c",
      foreground: "#e6efe9",
      surface: "#192528",
      border: "#33443f",
      muted: "#a2b3ab",
      accent: "#52c7ff",
    },
    world: {
      light: "#56c8ff",
      floor:
        "linear-gradient(90deg, #56c8ff 0 33%, #ff9a1f 33% 66%, #7dd35a 66% 100%)",
    },
  },
  "team-fortress-classic": {
    colors: {
      background: "#1e1c17",
      foreground: "#e8e4d9",
      surface: "#2a2620",
      border: "#4a4236",
      muted: "#a8a08d",
      accent: "#e8665f",
    },
    world: {
      light: "#f68f87",
      floor: "linear-gradient(90deg, #f68f87 0 50%, #8fb4ee 50% 100%)",
    },
  },
  "team-fortress-2": {
    colors: {
      background: "#1a1712",
      foreground: "#f2e8d0",
      surface: "#24201a",
      border: "#4a4034",
      muted: "#b8a890",
      accent: "#e8665f",
    },
    world: {
      light: "#e8665f",
      floor: "linear-gradient(90deg, #b8312b 0 50%, #3d6fae 50% 100%)",
    },
    rooms: "poster",
  },
  "left-4-dead": {
    colors: {
      background: "#0e130d",
      foreground: "#e6edd8",
      surface: "#151c13",
      border: "#2b3a26",
      muted: "#9fb08a",
      accent: "#8db03c",
    },
    world: {
      light: "#9cc24a",
      floor:
        "repeating-linear-gradient(-45deg, #e8a817 0 0.9rem, #14170f 0.9rem 1.8rem)",
    },
  },
  "left-4-dead-2": {
    colors: {
      background: "#1d1a16",
      foreground: "#e8dcc8",
      surface: "#28241d",
      border: "#42382a",
      muted: "#b0a080",
      accent: "#a4c24a",
    },
    world: {
      light: "#b6d44f",
      floor:
        "repeating-linear-gradient(-45deg, #e0a63a 0 0.9rem, #1c1810 0.9rem 1.8rem)",
    },
  },
  "counter-strike": {
    colors: {
      background: "#12161a",
      foreground: "#e3e8ec",
      surface: "#1a2025",
      border: "#2f3a43",
      muted: "#9aa7b2",
      accent: "#8fa1b2",
    },
  },
  "counter-strike-source": {
    colors: {
      background: "#13171a",
      foreground: "#e4e8ea",
      surface: "#1c2226",
      border: "#323c42",
      muted: "#a3adb3",
      accent: "#8fa1b2",
    },
  },
  "counter-strike-global-offensive": {
    colors: {
      background: "#12141a",
      foreground: "#eceae4",
      surface: "#1b1e26",
      border: "#333743",
      muted: "#a7a9b0",
      accent: "#9fb4c8",
    },
  },
  "counter-strike-2": {
    colors: {
      background: "#0f1318",
      foreground: "#e8edf3",
      surface: "#181e26",
      border: "#2f3947",
      muted: "#a1adbb",
      accent: "#5ab0ff",
    },
  },
  "counter-strike-condition-zero": {
    colors: {
      background: "#14170f",
      foreground: "#e9e8d2",
      surface: "#1e2216",
      border: "#383e26",
      muted: "#adb08f",
      accent: "#c8b15a",
    },
  },
  "counter-strike-condition-zero-deleted-scenes": {
    colors: {
      background: "#121611",
      foreground: "#e6e9d6",
      surface: "#1b2118",
      border: "#343d2a",
      muted: "#a9b095",
      accent: "#b8c07a",
    },
  },
};
