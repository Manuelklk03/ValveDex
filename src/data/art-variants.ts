import type { LineIcon } from "./universe-art";

// Dibujos que se turnan con el principal en las cabeceras y los dosieres (hechos con Codex). Clave: id del juego, o
// «universe:» y el id del universo
export const artVariants: Record<string, LineIcon[]> = {
  "universe:team-fortress": [
    {
      src: "/images/icons/alt-universo-team-fortress-2.webp",
      width: 1000,
      height: 597,
    },
    {
      src: "/images/icons/alt-universo-team-fortress-3.webp",
      width: 1000,
      height: 925,
    },
  ],
  "universe:portal": [
    {
      src: "/images/icons/alt-universo-portal-2.webp",
      width: 604,
      height: 1000,
    },
    {
      src: "/images/icons/alt-universo-portal-3.webp",
      width: 1000,
      height: 764,
    },
  ],
  "universe:left-4-dead": [
    {
      src: "/images/icons/alt-universo-left-4-dead-2.webp",
      width: 1000,
      height: 806,
    },
  ],
  "universe:counter-strike": [
    {
      src: "/images/icons/alt-universo-counter-strike-2.webp",
      width: 1000,
      height: 671,
    },
  ],
  "team-fortress-2": [
    {
      src: "/images/icons/alt-juego-team-fortress-2-2.webp",
      width: 1000,
      height: 682,
    },
    {
      src: "/images/icons/alt-juego-team-fortress-2-3.webp",
      width: 856,
      height: 1000,
    },
  ],
  "half-life-2": [
    {
      src: "/images/icons/alt-juego-half-life-2.webp",
      width: 1000,
      height: 901,
    },
    {
      src: "/images/icons/alt-juego-half-life-2-2.webp",
      width: 1000,
      height: 661,
    },
  ],
  "portal-2": [
    { src: "/images/icons/alt-juego-portal-2.webp", width: 1000, height: 763 },
  ],
  "left-4-dead-2": [
    {
      src: "/images/icons/alt-juego-left-4-dead-2-2.webp",
      width: 1000,
      height: 693,
    },
  ],
};
