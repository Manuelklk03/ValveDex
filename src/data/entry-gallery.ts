import type { MediaAsset } from "@/domain/media-asset";

export type GalleryShot = { caption: string; image: MediaAsset };

// Captura oficial publicada en la tienda de Steam
function storeShot(
  file: string,
  width: number,
  height: number,
  alt: string,
  caption: string,
): GalleryShot {
  return {
    caption,
    image: {
      src: `/images/gallery/${file}.webp`,
      alt,
      width,
      height,
      source: {
        title: "Half-Life 2 en la tienda de Steam",
        url: "https://store.steampowered.com/app/220/HalfLife_2/",
        kind: "official",
      },
      credit: "Captura oficial de Half-Life 2",
      license: "Material promocional © Valve",
    },
  };
}

// Captura propia con el juego en marcha, sin colocar nada en la escena
function gameShot(file: string, alt: string, caption: string): GalleryShot {
  const shot = storeShot(file, 1280, 720, alt, caption);
  return {
    ...shot,
    image: {
      ...shot.image,
      credit: "Captura propia de Half-Life 2",
      license: "Material del juego © Valve",
    },
  };
}

// Imágenes del juego en marcha, debajo del modelo de la ficha. El pie cuenta lo que se ve
export const entryGallery: Record<string, GalleryShot[]> = {
  "hl2-highway-17": [
    gameShot(
      "hl2-highway-17-1",
      "Muelle de madera con una grúa y una valla junto al mar",
      "El muelle del primer mapa del capítulo: la grúa con su imán y, al fondo, el buggy.",
    ),
    gameShot(
      "hl2-highway-17-2",
      "Cajas y muros de hormigón numerados en el muelle",
      "El otro extremo del muelle, con cajas apiladas y los diques numerados 87 y 88.",
    ),
  ],
  "hl2-overwatch-soldier": [
    storeShot(
      "hl2-overwatch-soldier-1",
      1280,
      720,
      "Dos soldados de la Alianza disparan a una criatura en un pabellón",
      "Los soldados avanzan separados y apuntan al mismo blanco; la línea de luz es su disparo.",
    ),
  ],
  "hl2-shotgun": [
    storeShot(
      "hl2-shotgun-1",
      1024,
      576,
      "Alyx Vance apunta con la escopeta a unos zombis en un pasillo",
      "Alyx empuña la escopeta a la altura del hombro en un pasillo con zombis.",
    ),
    gameShot(
      "hl2-shotgun-2",
      "La escopeta en primera persona sobre un muelle",
      "En primera persona, tal como la lleva Gordon: apoyada en la cadera, sin apuntar.",
    ),
  ],
};
