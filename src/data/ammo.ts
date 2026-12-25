import type { MediaAsset } from "@/domain/media-asset";

export type AmmoBox = { name: string; image: MediaAsset };

const games = {
  1: { label: "Half-Life", path: "70/HalfLife" },
  2: { label: "Half-Life 2", path: "220/HalfLife_2" },
};

function box(
  id: string,
  name: string,
  game: keyof typeof games,
  width: number,
  height: number,
): AmmoBox {
  const { label, path } = games[game];
  return {
    name,
    image: {
      src: `/images/ammo/${id}.webp`,
      alt: `${name}, con el modelo de ${label}`,
      width,
      height,
      source: {
        title: `${label} en Steam (archivos del juego)`,
        url: `https://store.steampowered.com/app/${path}/`,
        kind: "official",
      },
      credit: `Render propio del modelo del juego (${label})`,
      license: "Material del juego © Valve",
    },
  };
}

export const ammoBoxes = {
  "9mm": box("9mm", "Cargador de 9 mm", 1, 559, 331),
  "9mm-box": box("9mm-box", "Caja grande de 9 mm", 1, 478, 455),
  "357": box("357", "Caja de .357", 1, 390, 470),
  "9mm-ar": box("9mm-ar", "Cargador de 9 mm del MP5", 1, 577, 270),
  "ar-grenade": box("ar-grenade", "Granadas del lanzagranadas", 1, 366, 404),
  buckshot: box("buckshot", "Caja de cartuchos de escopeta", 1, 405, 481),
  bolts: box("bolts", "Virotes de ballesta", 1, 511, 178),
  rocket: box("rocket", "Cohete", 1, 236, 522),
  uranium: box("uranium", "Caja de uranio", 1, 544, 445),
  "556": box("556", "Caja de 5,56 mm", 1, 407, 458),
  "762": box("762", "Caja de 7,62 mm", 1, 384, 318),
  "hl2-pistol": box("hl2-pistol", "Caja de munición de pistola", 2, 440, 509),
  "hl2-357": box("hl2-357", "Caja de .357", 2, 477, 425),
  "hl2-smg": box("hl2-smg", "Caja de munición del subfusil", 2, 520, 522),
  "hl2-grenade": box("hl2-grenade", "Granada del subfusil", 2, 531, 249),
  "hl2-pulse": box("hl2-pulse", "Cargador de pulso", 2, 378, 481),
  "hl2-buckshot": box(
    "hl2-buckshot",
    "Caja de cartuchos de escopeta",
    2,
    406,
    531,
  ),
  "hl2-bolts": box("hl2-bolts", "Virotes de ballesta", 2, 398, 295),
  "hl2-rocket": box("hl2-rocket", "Cohete", 2, 373, 258),
} satisfies Record<string, AmmoBox>;

// Cajas que recoge cada arma en el juego. Se asigna por ficha y no por el texto de «Munición», que es ambiguo.
// Las armas que no usan caja (las que se lanzan o se recargan solas) no figuran
export const weaponAmmo: Record<string, (keyof typeof ammoBoxes)[]> = {
  // La pistola y el MP5 comparten la munición de 9 mm: cualquiera de las tres sirve para las dos
  "glock-17": ["9mm", "9mm-ar", "9mm-box"],
  "colt-python": ["357"],
  mp5: ["9mm", "9mm-ar", "9mm-box", "ar-grenade"],
  "spas-12": ["buckshot"],
  crossbow: ["bolts"],
  rpg: ["rocket"],
  "tau-cannon": ["uranium"],
  "gluon-gun": ["uranium"],
  "desert-eagle": ["357"],
  m249: ["556"],
  m40a1: ["762"],
  "displacer-cannon": ["uranium"],
  "hl2-pistol": ["hl2-pistol"],
  "hl2-357": ["hl2-357"],
  "hl2-smg": ["hl2-smg", "hl2-grenade"],
  "hl2-pulse-rifle": ["hl2-pulse"],
  "hl2-shotgun": ["hl2-buckshot"],
  "hl2-crossbow": ["hl2-bolts"],
  "hl2-rpg": ["hl2-rocket"],
};
