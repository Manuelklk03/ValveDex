import { lineIcons, type LineIcon } from "./universe-art";

// Arte de cada dossier de juego: captura propia de fondo, iconos de línea de Manuel (se pintan con el color del
// dossier) y un modelo 3D opcional que aparece al activarlo con el ratón o el teclado.

export type DossierArt = {
  backdrop?: string;
  icons: LineIcon[];
  model?: string;
  modelTilt?: number;
  // Giro sobre X para los modelos que vienen tumbados (π/2 los pone de pie)
  modelRoll?: number;
  // Arma que sostiene el modelo (personajes horneados con ATTACH)
  modelWeapon?: string;
  // Oscilación en lugar de giro completo, en radianes
  modelSway?: number;
  // Los dos dibujos al mismo tamaño y alineados, en vez del segundo más pequeño
  iconsEven?: boolean;
  // Color propio del segundo dibujo
  secondTint?: string;
  // Ancho del dibujo en la cabecera grande, para que uno muy ancho no pise el título
  heroWidth?: string;
  // Color del icono si no debe ser el del dossier (valor de `background`, admite degradados)
  tint?: string;
  // Alto de la caja de iconos en pantallas anchas, si debe ser menor que el de serie (valor CSS)
  iconsHeight?: string;
  // Opacidad de los iconos en pantallas anchas, si deben verse más que de serie (0,26)
  iconsOpacity?: number;
};

export const dossierArt: Record<string, DossierArt> = {
  "half-life": {
    backdrop: "/images/entries/anomalous-materials-half-life.webp",
    icons: [lineIcons["gordon-standing"]],
  },
  "half-life-opposing-force": {
    backdrop: "/images/entries/of-boot-camp-half-life-opposing-force.webp",
    icons: [lineIcons["hecu-marine"]],
  },
  "half-life-blue-shift": {
    backdrop:
      "/images/entries/bs-living-quarters-outbound-half-life-blue-shift.webp",
    icons: [lineIcons.barney],
    // Blanco y a menos altura que el resto: Barney cabe entero dentro de la banda azul de la cabecera
    tint: "#ffffff",
    iconsHeight: "14.5rem",
  },
  "half-life-decay": {
    icons: [lineIcons["gina-colette"]],
  },
  "half-life-2": {
    backdrop: "/images/entries/hl2-highway-17-half-life-2.webp",
    icons: [lineIcons["gordon-hl2"], lineIcons["c17-skull"]],
    model: "/models/universes/hl2-gravity-gun.glb",
    modelSway: 0.55,
  },
  "half-life-2-episode-one": {
    backdrop:
      "/images/entries/ep1-direct-intervention-half-life-2-episode-one.webp",
    icons: [lineIcons["dog-standing"]],
    model: "/models/universes/ep1-zombine.glb",
  },
  "half-life-2-episode-two": {
    backdrop: "/images/entries/ep2-riding-shotgun-half-life-2-episode-two.webp",
    icons: [lineIcons.hunter, lineIcons.antlion],
    // Verde de cazador y ámbar de hormiga león, los dos al mismo tamaño
    tint: "#14663a",
    secondTint: "#a85400",
    iconsOpacity: 0.9,
    iconsEven: true,
    iconsHeight: "15rem",
    model: "/models/universes/ep2-hunter.glb",
  },
  "half-life-alyx": {
    backdrop: "/images/entries/alyx-gravity-gloves-half-life-alyx.webp",
    icons: [lineIcons["alyx-standing"]],
  },
  // Juegos sin dossier propio: el emblema de lote 3 ocupa el hueco de la silueta
  "sven-co-op": { icons: [lineIcons["sven-coop-emblem"]] },
  "half-life-dreamcast": { icons: [lineIcons["dreamcast-emblem"]] },
  // Team Fortress: los mercenarios pintados mitad RED, mitad BLU
  "team-fortress-classic": {
    icons: [lineIcons["team-fortress-classic"]],
    tint: "linear-gradient(90deg, #ff6a5c 50%, #6ea2ff 50%)",
    iconsOpacity: 0.95,
    // El título «Team Fortress Classic» es largo: un icono más pequeño cabe en el hueco sin pisarlo
    iconsHeight: "13rem",
  },
  "team-fortress-2": {
    icons: [lineIcons["tf2-duo"]],
    tint: "linear-gradient(115deg, #a02a22 50%, #1f4a94 50%)",
    iconsOpacity: 0.9,
    model: "/models/universes/tf2-heavy.glb",
    modelWeapon: "/models/universes/tf2-minigun.glb",
  },
  // Left 4 Dead: la Witch al activar el dossier; el Jockey en la segunda parte. Texturas a 512 px
  "left-4-dead": {
    icons: [lineIcons["left-4-dead"]],
    tint: "#e9e2d0",
    iconsOpacity: 0.8,
    model: "/models/universes/l4d-witch.glb",
  },
  "left-4-dead-2": {
    icons: [lineIcons["left-4-dead-2"]],
    tint: "#f0c46a",
    iconsOpacity: 0.85,
    model: "/models/universes/l4d2-jockey.glb",
  },
  // Portal: el dispositivo de portales en naranja y azul; en Portal 2, GLaDOS y Wheatley en azul
  portal: {
    icons: [lineIcons["companion-cube"]],
    tint: "linear-gradient(90deg, #b85a00 50%, #0f62b8 50%)",
    iconsOpacity: 0.85,
    model: "/models/universes/portal-gun.glb",
    modelSway: 0.6,
  },
  "portal-2": {
    icons: [lineIcons.glados, lineIcons.wheatley],
    tint: "#52c7ff",
    iconsOpacity: 0.5,
    model: "/models/universes/portal2-turret.glb",
  },
  // Counter-Strike: un icono por juego, teñido según su época
  "counter-strike": {
    icons: [lineIcons["counter-strike-1-6"]],
    tint: "#8fa1b2",
    iconsOpacity: 0.5,
  },
  "counter-strike-source": {
    icons: [lineIcons["counter-strike-source"]],
    tint: "#8fa1b2",
    iconsOpacity: 0.5,
    model: "/models/universes/css-ak47.glb",
    modelTilt: 0.3,
  },
  "counter-strike-global-offensive": {
    icons: [lineIcons["counter-strike-global-offensive"]],
    tint: "#9fb4c8",
    iconsOpacity: 0.5,
  },
  "counter-strike-2": {
    icons: [lineIcons["counter-strike-2"]],
    tint: "#5ab0ff",
    iconsOpacity: 0.5,
  },
  "counter-strike-condition-zero": {
    icons: [lineIcons["counter-strike-condition-zero"]],
    tint: "#c2b280",
    iconsOpacity: 0.5,
  },
  "counter-strike-condition-zero-deleted-scenes": {
    icons: [lineIcons["counter-strike-condition-zero-deleted-scenes"]],
    tint: "#b8c07a",
    iconsOpacity: 0.5,
  },
};
