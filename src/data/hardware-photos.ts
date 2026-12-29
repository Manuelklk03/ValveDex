import type { MediaAsset } from "@/domain/media-asset";

// Imágenes promocionales que Valve publica en la ficha de cada producto en la tienda de Steam
const official = (
  id: string,
  appId: number,
  alt: string,
  width: number,
  height: number,
): MediaAsset => ({
  src: `/images/hardware/${id}.webp`,
  alt,
  width,
  height,
  source: {
    title: "Ficha del producto en la tienda de Steam",
    url: `https://store.steampowered.com/app/${appId}/`,
    kind: "official",
  },
  credit: "Valve; convertida a WebP",
  license: "Material promocional © Valve",
});

// Sustituyen a las fotos anteriores de los mismos dispositivos
export const officialHardwarePhotos: Record<string, MediaAsset> = {
  "steam-controller": official(
    "steam-controller",
    353370,
    "Steam Controller de 2015 de frente, con sus dos trackpads circulares",
    1200,
    675,
  ),
  "valve-index": official(
    "valve-index",
    1059530,
    "Casco Valve Index visto de tres cuartos sobre fondo negro",
    1200,
    675,
  ),
  "steam-deck": official(
    "steam-deck",
    1675180,
    "Steam Deck junto a su funda de transporte",
    1200,
    675,
  ),
  "steam-deck-oled": official(
    "steam-deck-oled",
    1675200,
    "Steam Deck OLED de frente con la biblioteca de Steam en pantalla",
    1200,
    675,
  ),
  "valve-index-controllers": official(
    "valve-index-controllers",
    1059550,
    "Los dos mandos de Valve Index con sus correas",
    1200,
    675,
  ),
  "steam-deck-dock": official(
    "steam-deck-dock",
    1696780,
    "Base de conexión de Steam Deck con su cable",
    1200,
    674,
  ),
  "steam-controller-2026": official(
    "steam-controller-2026",
    4165870,
    "Steam Controller de 2026 visto desde atrás",
    1200,
    675,
  ),
  "steam-machine-2026": official(
    "steam-machine-2026",
    4165910,
    "Steam Machine de 2026, un cubo negro visto en esquina",
    1200,
    675,
  ),
  "steam-frame": official(
    "steam-frame",
    4165890,
    "Visor Steam Frame entre sus dos mandos, con el logotipo del producto",
    1200,
    675,
  ),
};
