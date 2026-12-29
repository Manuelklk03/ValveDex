import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";

// Poses de acción de los modelos del juego (GoldSrc y Source). La imagen principal de la ficha es siempre la de reposo
// (idle); estas se pasan con el selector. Fila: ficha, juego, rótulo, [archivo, ancho, alto] y, si hay, el HD.
type File = [string, number, number];

export const modelPoses: [string, string, string, File, File?][] = [
  [
    "alien-grunt",
    "half-life",
    "Andando",
    ["alien-grunt-half-life-gs-pose1", 593, 746],
    ["alien-grunt-half-life-gs-pose1-hd", 593, 746],
  ],
  [
    "alien-grunt",
    "half-life",
    "Amenaza",
    ["alien-grunt-half-life-gs-pose2", 636, 680],
    ["alien-grunt-half-life-gs-pose2-hd", 636, 680],
  ],
  [
    "female-assassin",
    "half-life",
    "Disparando",
    ["female-assassin-half-life-gs-pose1", 355, 605],
  ],
  [
    "barney-calhoun",
    "half-life",
    "Andando",
    ["barney-calhoun-half-life-gs-pose1", 335, 930],
    ["barney-calhoun-half-life-gs-pose1-hd", 335, 930],
  ],
  [
    "eli-vance",
    "half-life",
    "Pensando",
    ["eli-vance-half-life-gs-pose1", 282, 930],
    ["eli-vance-half-life-gs-pose1-hd", 282, 930],
  ],
  [
    "isaac-kleiner",
    "half-life",
    "Pensando",
    ["isaac-kleiner-half-life-gs-pose1", 285, 930],
    ["isaac-kleiner-half-life-gs-pose1-hd", 285, 930],
  ],
  [
    "isaac-kleiner",
    "half-life",
    "Se seca las manos",
    ["isaac-kleiner-half-life-gs-pose2", 279, 930],
    ["isaac-kleiner-half-life-gs-pose2-hd", 279, 930],
  ],
  [
    "gordon-freeman",
    "half-life",
    "Alerta",
    ["gordon-freeman-half-life-gs-pose1", 292, 930],
  ],
  [
    "gordon-freeman",
    "half-life",
    "Corriendo",
    ["gordon-freeman-half-life-gs-pose2", 310, 910],
  ],
  [
    "adrian-shephard",
    "half-life-opposing-force",
    "Alerta",
    ["adrian-shephard-half-life-opposing-force-gs-pose1", 322, 930],
  ],
  [
    "adrian-shephard",
    "half-life-opposing-force",
    "Corriendo",
    ["adrian-shephard-half-life-opposing-force-gs-pose2", 332, 926],
  ],
  [
    "automatic-turret",
    "half-life",
    "Plegada",
    ["automatic-turret-half-life-gs-pose2", 689, 513],
  ],
  [
    "sentry-gun",
    "half-life",
    "Plegada",
    ["sentry-gun-half-life-gs-pose1", 359, 930],
  ],
  ["tentacle", "half-life", "Golpe", ["tentacle-half-life-gs-pose1", 333, 874]],
  [
    "tentacle",
    "half-life",
    "Erguido",
    ["tentacle-half-life-gs-pose2", 160, 930],
  ],
  [
    "black-mesa-scientists",
    "half-life",
    "Escribiendo",
    ["black-mesa-scientists-half-life-original-pose1", 295, 930],
    ["black-mesa-scientists-half-life-hd-pose1", 295, 930],
  ],
  [
    "black-mesa-scientists",
    "half-life",
    "Asustado",
    ["black-mesa-scientists-half-life-original-pose2", 339, 930],
    ["black-mesa-scientists-half-life-hd-pose2", 339, 930],
  ],
  [
    "black-mesa-security-guards",
    "half-life",
    "Disparando",
    ["black-mesa-security-guards-half-life-original-pose1", 278, 930],
    ["black-mesa-security-guards-half-life-hd-pose1", 278, 930],
  ],
  [
    "black-mesa-security-guards",
    "half-life",
    "Saludando",
    ["black-mesa-security-guards-half-life-original-pose2", 429, 930],
    ["black-mesa-security-guards-half-life-hd-pose2", 429, 930],
  ],
  [
    "g-man",
    "half-life",
    "Se arregla",
    ["g-man-half-life-original-pose1", 378, 930],
    ["g-man-half-life-hd-pose1", 378, 930],
  ],
  [
    "g-man",
    "half-life",
    "Observando",
    ["g-man-half-life-original-pose2", 314, 930],
    ["g-man-half-life-hd-pose2", 314, 930],
  ],
  [
    "hecu-marine",
    "half-life",
    "Agachado",
    ["hecu-marine-half-life-original-pose1", 550, 679],
    ["hecu-marine-half-life-hd-pose1", 550, 679],
  ],
  [
    "hecu-marine",
    "half-life",
    "Dando señales",
    ["hecu-marine-half-life-original-pose2", 545, 857],
    ["hecu-marine-half-life-hd-pose2", 545, 857],
  ],
  [
    "vortigaunt",
    "half-life",
    "Descarga",
    ["vortigaunt-half-life-original-pose1", 546, 606],
    ["vortigaunt-half-life-hd-pose1", 546, 606],
  ],
  [
    "vortigaunt",
    "half-life",
    "Corriendo",
    ["vortigaunt-half-life-original-pose2", 594, 770],
    ["vortigaunt-half-life-hd-pose2", 594, 770],
  ],
  [
    "drill-sergeant-barnes",
    "opposing-force",
    "Con megáfono",
    ["drill-sergeant-barnes-opposing-force-pose1", 379, 953],
  ],
  [
    "hecu-ally-grunt",
    "opposing-force",
    "Apuntando",
    ["hecu-ally-grunt-opposing-force-original-pose1", 384, 856],
    ["hecu-ally-grunt-opposing-force-hd-pose1", 384, 856],
  ],
  [
    "hecu-ally-saw",
    "opposing-force",
    "Apuntando",
    ["hecu-ally-saw-opposing-force-original-pose1", 447, 856],
    ["hecu-ally-saw-opposing-force-hd-pose1", 447, 856],
  ],
  [
    "hecu-engineer",
    "opposing-force",
    "Soldando",
    ["hecu-engineer-opposing-force-original-pose1", 470, 994],
    ["hecu-engineer-opposing-force-hd-pose1", 470, 994],
  ],
  [
    "hecu-medic",
    "opposing-force",
    "Apuntando",
    ["hecu-medic-opposing-force-original-pose1", 393, 952],
    ["hecu-medic-opposing-force-hd-pose1", 393, 952],
  ],
  [
    "male-assassin",
    "opposing-force",
    "Apuntando",
    ["male-assassin-opposing-force-original-pose1", 340, 882],
    ["male-assassin-opposing-force-hd-pose1", 340, 882],
  ],
  [
    "otis",
    "opposing-force",
    "Apuntando",
    ["otis-opposing-force-pose1", 335, 1033],
  ],
  [
    "rosenberg",
    "blue-shift",
    "Señalando",
    ["rosenberg-blue-shift-original-pose1", 620, 985],
    ["rosenberg-blue-shift-hd-pose1", 620, 985],
  ],
  [
    "shock-trooper",
    "opposing-force",
    "En guardia",
    ["shock-trooper-opposing-force-pose1", 511, 856],
  ],
  [
    "simmons",
    "blue-shift",
    "Pensando",
    ["simmons-blue-shift-original-pose1", 346, 1091],
    ["simmons-blue-shift-hd-pose1", 346, 1091],
  ],
  [
    "alyx-vance",
    "half-life-2",
    "Apuntando",
    ["alyx-vance-half-life-2-pose1", 301, 930],
  ],
  ["d0g", "half-life-2", "Gesto", ["d0g-half-life-2-pose1", 883, 866]],
  [
    "ep1-zombine",
    "half-life-2-episode-one",
    "En acción",
    ["ep1-zombine-half-life-2-episode-one-pose1", 584, 930],
  ],
  [
    "ep2-arne-magnusson",
    "half-life-2-episode-two",
    "Gesto",
    ["ep2-arne-magnusson-half-life-2-episode-two-pose1", 344, 930],
  ],
  [
    "ep2-hunter",
    "half-life-2-episode-two",
    "En acción",
    ["ep2-hunter-half-life-2-episode-two-pose1", 843, 930],
  ],
  [
    "hl2-all-knowing-vortigaunt",
    "half-life-2",
    "Gesto",
    ["hl2-all-knowing-vortigaunt-half-life-2-pose1", 719, 930],
  ],
  [
    "hl2-antlion-guard",
    "half-life-2",
    "En acción",
    ["hl2-antlion-guard-half-life-2-pose1", 909, 914],
  ],
  [
    "hl2-antlion",
    "half-life-2",
    "En acción",
    ["hl2-antlion-half-life-2-pose1", 936, 843],
  ],
  [
    "hl2-barney-calhoun",
    "half-life-2",
    "Apuntando",
    ["hl2-barney-calhoun-half-life-2-pose1", 403, 930],
  ],
  [
    "hl2-civil-protection",
    "half-life-2",
    "Apuntando",
    ["hl2-civil-protection-half-life-2-pose1", 362, 930],
  ],
  [
    "hl2-classic-zombie",
    "half-life-2",
    "En acción",
    ["hl2-classic-zombie-half-life-2-pose1", 596, 667],
  ],
  [
    "hl2-combine-elite",
    "half-life-2",
    "Apuntando",
    ["hl2-combine-elite-half-life-2-pose1", 441, 930],
  ],
  [
    "hl2-eli-vance",
    "half-life-2",
    "Gesto",
    ["hl2-eli-vance-half-life-2-pose1", 369, 930],
  ],
  [
    "hl2-poison-zombie",
    "half-life-2",
    "En acción",
    ["hl2-poison-zombie-half-life-2-pose1", 690, 762],
  ],
  [
    "hl2-fast-zombie",
    "half-life-2",
    "En acción",
    ["hl2-fast-zombie-half-life-2-pose1", 711, 630],
  ],
  [
    "hl2-classic-zombie",
    "half-life-2-episode-one",
    "En acción",
    ["hl2-classic-zombie-half-life-2-pose1", 596, 667],
  ],
  [
    "hl2-classic-zombie",
    "half-life-2-episode-two",
    "En acción",
    ["hl2-classic-zombie-half-life-2-pose1", 596, 667],
  ],
  [
    "hl2-poison-zombie",
    "half-life-2-episode-one",
    "En acción",
    ["hl2-poison-zombie-half-life-2-pose1", 690, 762],
  ],
  [
    "hl2-poison-zombie",
    "half-life-2-episode-two",
    "En acción",
    ["hl2-poison-zombie-half-life-2-pose1", 690, 762],
  ],
  [
    "hl2-fast-zombie",
    "half-life-2-episode-one",
    "En acción",
    ["hl2-fast-zombie-half-life-2-pose1", 711, 630],
  ],
  [
    "hl2-fast-zombie",
    "half-life-2-episode-two",
    "En acción",
    ["hl2-fast-zombie-half-life-2-pose1", 711, 630],
  ],
  [
    "hl2-g-man",
    "half-life-2",
    "Gesto",
    ["hl2-g-man-half-life-2-pose1", 327, 930],
  ],
  [
    "hl2-isaac-kleiner",
    "half-life-2",
    "Gesto",
    ["hl2-isaac-kleiner-half-life-2-pose1", 793, 930],
  ],
  [
    "hl2-odessa-cubbage",
    "half-life-2",
    "Gesto",
    ["hl2-odessa-cubbage-half-life-2-pose1", 419, 930],
  ],
  [
    "hl2-overwatch-soldier",
    "half-life-2",
    "Apuntando",
    ["hl2-overwatch-soldier-half-life-2-pose1", 449, 930],
  ],
  [
    "judith-mossman",
    "half-life-2",
    "Gesto",
    ["judith-mossman-half-life-2-pose1", 302, 930],
  ],
  [
    "l4d-boomer",
    "left-4-dead",
    "En acción",
    ["l4d-boomer-left-4-dead-pose1", 745, 1027],
  ],
  [
    "l4d-charger",
    "left-4-dead-2",
    "En acción",
    ["l4d-charger-left-4-dead-2-pose1", 786, 1319],
  ],
  [
    "l4d-hunter",
    "left-4-dead",
    "En acción",
    ["l4d-hunter-left-4-dead-pose1", 974, 998],
  ],
  [
    "l4d-louis",
    "left-4-dead",
    "Apuntando",
    ["l4d-louis-left-4-dead-pose1", 371, 930],
  ],
  [
    "l4d-smoker",
    "left-4-dead",
    "En acción",
    ["l4d-smoker-left-4-dead-pose1", 374, 493],
  ],
  [
    "l4d-tank",
    "left-4-dead",
    "En acción",
    ["l4d-tank-left-4-dead-pose1", 383, 444],
  ],
  [
    "l4d-witch",
    "left-4-dead",
    "Sentada",
    ["l4d-witch-left-4-dead-pose1", 625, 558],
  ],
  [
    "l4d-zoey",
    "left-4-dead",
    "Apuntando",
    ["l4d-zoey-left-4-dead-pose1", 322, 930],
  ],
  [
    "wallace-breen",
    "half-life-2",
    "Gesto",
    ["wallace-breen-half-life-2-pose1", 276, 930],
  ],
];

const hdIdle: Record<string, [number, number]> = {
  "barney-calhoun": [353, 930],
  "alien-grunt": [591, 719],
  "eli-vance": [292, 930],
  "isaac-kleiner": [295, 930],
};

export function withModelPoses(entry: Entry): Entry {
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) => {
      const main = appearance.images?.original;
      if (!appearance.images || !main) return appearance;
      // Las expansiones que enseñan el modelo del juego base heredan también sus poses
      const rows = modelPoses.filter(
        ([id, game]) =>
          id === entry.id &&
          (main.src === `/images/entries/${id}-${game}.webp` ||
            main.src.startsWith(`/images/entries/${id}-${game}-`)),
      );
      const asset = (
        [file, width, height]: File,
        label: string,
      ): MediaAsset => ({
        ...main,
        // Las versiones HD salen de la carpeta _hd del mismo juego
        ...(file.endsWith("-hd") && {
          credit: main.credit?.replace(/(\w+)\/models/, "$1_hd/models"),
        }),
        src: `/images/entries/${file}.webp`,
        alt: `${entry.name}, pose: ${label.toLowerCase()}`,
        width,
        height,
      });
      // La imagen en reposo de estos también tiene versión High Definition (Barney, el guardia de Blue Shift)
      const hdSize = hdIdle[entry.id];
      const hd =
        hdSize && main.src.endsWith("-half-life-gs.webp")
          ? {
              ...asset([`${entry.id}-half-life-gs-hd`, ...hdSize], "reposo"),
              alt: `${entry.name}, con el modelo del High Definition Pack`,
            }
          : appearance.images.hd;
      if (rows.length === 0 && hd === appearance.images.hd) return appearance;
      return {
        ...appearance,
        images: {
          ...appearance.images,
          hd,
          ...(rows.length > 0 && {
            poses: rows.map(([, , label, original, alt]) => ({
              label,
              original: asset(original, label),
              ...(alt && { hd: asset(alt, label) }),
            })),
          }),
        },
      };
    }),
  };
}
