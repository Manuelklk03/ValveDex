import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";

// Poses de acción de los modelos GoldSrc de Half-Life y sus expansiones. La imagen principal de la ficha es siempre la de reposo
// (idle); estas se pasan con el selector. Fila: ficha, juego, rótulo, [archivo, ancho, alto] y, si hay, el HD.
type File = [string, number, number];

export const modelPoses: [string, string, string, File, File?][] = [
  [
    "alien-grunt",
    "half-life",
    "Andando",
    ["alien-grunt-half-life-gs-pose1", 587, 731],
  ],
  [
    "alien-grunt",
    "half-life",
    "Amenaza",
    ["alien-grunt-half-life-gs-pose2", 633, 665],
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
    ["barney-calhoun-half-life-gs-pose1", 336, 930],
  ],
  [
    "eli-vance",
    "half-life",
    "Pensando",
    ["eli-vance-half-life-gs-pose1", 282, 930],
  ],
  [
    "isaac-kleiner",
    "half-life",
    "Pensando",
    ["isaac-kleiner-half-life-gs-pose1", 285, 930],
  ],
  [
    "isaac-kleiner",
    "half-life",
    "Se seca las manos",
    ["isaac-kleiner-half-life-gs-pose2", 259, 930],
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
    "Disparando",
    ["automatic-turret-half-life-gs-pose1", 636, 533],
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
];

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
        src: `/images/entries/${file}.webp`,
        alt: `${entry.name}, pose: ${label.toLowerCase()}`,
        width,
        height,
      });
      // Barney Calhoun usa el guardia sin casco ni chaleco de Blue Shift, que sí tiene versión HD
      const hd =
        entry.id === "barney-calhoun" && main.src.endsWith("-half-life-gs.webp")
          ? {
              ...asset(["barney-calhoun-half-life-hd", 353, 930], "reposo"),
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
