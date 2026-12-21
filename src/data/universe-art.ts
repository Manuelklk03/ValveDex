// Material gráfico de cada saga para sus tarjetas y dossieres: captura propia de fondo (de public/images/entries),
// icono de línea (public/images/icons, trazo negro con alfa que se tiñe con el color de la saga) y un modelo 3D
// opcional que gira al pasar el ratón. Los iconos los dibuja Manuel; las capturas y los modelos salen de los juegos.

import { universePalettes } from "./universe-palettes";

export type LineIcon = { src: string; width: number; height: number };

// Los 19 iconos de línea, recortados al trazo (lado largo de 1000 px)
export const lineIcons = {
  hunter: { src: "/images/icons/hunter.webp", width: 938, height: 1016 },
  "alyx-pistol": {
    src: "/images/icons/alyx-pistol.webp",
    width: 1016,
    height: 612,
  },
  citadel: { src: "/images/icons/citadel.webp", width: 985, height: 1016 },
  "c17-skull": {
    src: "/images/icons/c17-skull.webp",
    width: 678,
    height: 1016,
  },
  "left-4-dead": {
    src: "/images/icons/left-4-dead.webp",
    width: 1016,
    height: 686,
  },
  "left-4-dead-2": {
    src: "/images/icons/left-4-dead-2.webp",
    width: 1016,
    height: 674,
  },
  "tf2-mercenaries": {
    src: "/images/icons/tf2-mercenaries.webp",
    width: 1016,
    height: 542,
  },
  antlion: { src: "/images/icons/antlion.webp", width: 869, height: 1016 },
  "gordon-hl2": {
    src: "/images/icons/gordon-hl2.webp",
    width: 758,
    height: 1016,
  },
  "gordon-hev": {
    src: "/images/icons/gordon-hev.webp",
    width: 471,
    height: 1016,
  },
  "hecu-marine": {
    src: "/images/icons/hecu-marine.webp",
    width: 402,
    height: 1016,
  },
  barney: { src: "/images/icons/barney.webp", width: 378, height: 1016 },
  "gina-colette": {
    src: "/images/icons/gina-colette.webp",
    width: 580,
    height: 1016,
  },
  "counter-strike": {
    src: "/images/icons/counter-strike.webp",
    width: 685,
    height: 1016,
  },
  // Iconos de cada juego de Counter-Strike y de Team Fortress Classic (lote 1 de assets, hechos con Codex)
  "counter-strike-1-6": {
    src: "/images/icons/counter-strike-1-6.webp",
    width: 949,
    height: 1016,
  },
  "counter-strike-condition-zero": {
    src: "/images/icons/counter-strike-condition-zero.webp",
    width: 746,
    height: 1016,
  },
  "counter-strike-condition-zero-deleted-scenes": {
    src: "/images/icons/counter-strike-condition-zero-deleted-scenes.webp",
    width: 999,
    height: 1016,
  },
  "counter-strike-source": {
    src: "/images/icons/counter-strike-source.webp",
    width: 944,
    height: 1016,
  },
  "counter-strike-global-offensive": {
    src: "/images/icons/counter-strike-global-offensive.webp",
    width: 1016,
    height: 665,
  },
  "counter-strike-2": {
    src: "/images/icons/counter-strike-2.webp",
    width: 1016,
    height: 849,
  },
  "team-fortress-classic": {
    src: "/images/icons/team-fortress-classic.webp",
    width: 1016,
    height: 937,
  },
  // Emblemas de saga: marca de un trazo para tarjetas, menú y buscador (aún sin usar)
  "emblem-half-life": {
    src: "/images/icons/emblem-half-life.webp",
    width: 1008,
    height: 1016,
  },
  "emblem-portal": {
    src: "/images/icons/emblem-portal.webp",
    width: 1016,
    height: 837,
  },
  "emblem-team-fortress": {
    src: "/images/icons/emblem-team-fortress.webp",
    width: 1010,
    height: 1016,
  },
  "emblem-left-4-dead": {
    src: "/images/icons/emblem-left-4-dead.webp",
    width: 1014,
    height: 988,
  },
  "emblem-counter-strike": {
    src: "/images/icons/emblem-counter-strike.webp",
    width: 866,
    height: 1016,
  },
  "portal-gun": {
    src: "/images/icons/portal-gun.webp",
    width: 1016,
    height: 450,
  },
  "portal-gun-fire": {
    src: "/images/icons/portal-gun-fire.webp",
    width: 1016,
    height: 383,
  },
  wheatley: { src: "/images/icons/wheatley.webp", width: 982, height: 1016 },
  glados: { src: "/images/icons/glados.webp", width: 637, height: 1016 },
  "companion-cube": {
    src: "/images/icons/companion-cube.webp",
    width: 990,
    height: 1016,
  },
  // Lote 3 (docs/assets-brief-3.md): una figura de pie por dossier, para no repetir la silueta
  "shephard-standing": {
    src: "/images/icons/shephard-standing.webp",
    width: 677,
    height: 1016,
  },
  "gordon-standing": {
    src: "/images/icons/gordon-standing.webp",
    width: 677,
    height: 1016,
  },
  "alyx-standing": {
    src: "/images/icons/alyx-standing.webp",
    width: 677,
    height: 1016,
  },
  "sven-coop-emblem": {
    src: "/images/icons/sven-coop-emblem.webp",
    width: 928,
    height: 1016,
  },
  "dreamcast-emblem": {
    src: "/images/icons/dreamcast-emblem.webp",
    width: 1016,
    height: 1016,
  },
  "dog-standing": {
    src: "/images/icons/dog-standing.webp",
    width: 677,
    height: 1016,
  },
  "kleiner-standing": {
    src: "/images/icons/kleiner-standing.webp",
    width: 677,
    height: 1016,
  },
} satisfies Record<string, LineIcon>;

export type UniverseArt = {
  accent: string;
  backdrop?: string;
  icon: LineIcon;
  model?: string;
  modelTilt?: number;
};

// Logotipos oficiales que el mapa de universos usa en lugar del emblema dibujado (alto entre ancho; `original`: se pinta con
// sus colores, y si no, como silueta clara porque el logotipo es negro)
export const officialLogos: Record<
  string,
  {
    src: string;
    aspect: number;
    original: boolean;
    // Ancho respecto al tamaño base del mapa (los logotipos muy apaisados necesitan más)
    scale?: number;
    // Placa de color detrás, para los logotipos que no se leen sobre el terreno
    plate?: string;
    // Versión del logotipo pensada para fondo oscuro (la lista de universos la usa en lugar de la placa)
    lightSrc?: string;
    // Ancho del logotipo en la lista de universos, en rem: los muy apaisados necesitan más
    listWidth: number;
  }
> = {
  // Los de cada saga son neutrales: el nombre de la saga, no el de un juego concreto (el de Team Fortress es el de TF2 sin el «2»)
  "half-life": {
    src: "/images/decor/logo-half-life.webp",
    aspect: 48 / 632,
    original: true,
    scale: 1.7,
    plate: "#0d1016",
    listWidth: 22,
  },
  portal: {
    src: "/images/decor/logo-portal.webp",
    aspect: 209 / 640,
    original: true,
    scale: 0.75,
    plate: "#f2f5f8",
    lightSrc: "/images/decor/logo-portal-light.webp",
    listWidth: 12,
  },
  "team-fortress": {
    src: "/images/decor/logo-team-fortress.webp",
    aspect: 300 / 1200,
    original: true,
    listWidth: 15,
  },
  "left-4-dead": {
    src: "/images/decor/logo-left-4-dead.webp",
    aspect: 194 / 640,
    original: true,
    listWidth: 12.5,
  },
  "counter-strike": {
    src: "/images/decor/logo-counter-strike.webp",
    aspect: 74 / 640,
    original: false,
    listWidth: 24,
  },
};

export const universeArt: Record<string, UniverseArt> = {
  "half-life": {
    accent: universePalettes["half-life"].accent,
    backdrop: "/images/entries/anomalous-materials-half-life.webp",
    icon: lineIcons["gordon-hev"],
    model: "/models/entries/crowbar-half-life-hd.glb",
    // La palanca es alargada: inclinada 55 grados gira como una pieza de museo, no como una hélice
    modelTilt: 0.95,
  },
  "team-fortress": {
    accent: universePalettes["team-fortress"].accent,
    icon: lineIcons["tf2-mercenaries"],
  },
  "left-4-dead": {
    accent: universePalettes["left-4-dead"].accent,
    icon: lineIcons["left-4-dead"],
  },
  portal: {
    accent: universePalettes.portal.accent,
    // La pistola mira a la izquierda y dispara una bola de energía al portal; el trazo se dibuja de izquierda a derecha, primero el portal y luego el arma
    icon: lineIcons["portal-gun-fire"],
    model: "/models/universes/portal-gun.glb",
    modelTilt: -Math.PI / 2,
  },
  "counter-strike": {
    accent: universePalettes["counter-strike"].accent,
    icon: lineIcons["counter-strike"],
    model: "/models/universes/css-ak47.glb",
    modelTilt: 0.3,
  },
};
