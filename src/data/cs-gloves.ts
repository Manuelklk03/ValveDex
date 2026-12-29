import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";
import { steamSources } from "./steam-sources";

// Guantes de CS:GO y CS2 con la imagen de inventario que trae el juego. No se pintan en 3D: sus pinturas no son una
// textura, el motor las genera con un sombreador propio. © Valve
const games = ["counter-strike-global-offensive", "counter-strike-2"];

// prettier-ignore
const rows: [string, string, number, number][] = [
  ["Guantes deportivos · Slingshot","/images/gloves/sporty_gloves_sporty_slingshot.webp",453,319],
  ["Guantes deportivos · Caja de Pandora","/images/gloves/sporty_gloves_sporty_purple.webp",453,319],
  ["Guantes de especialista · Mogul","/images/gloves/specialist_gloves_specialist_winterhex.webp",453,315],
  ["Guantes de especialista · Tela escarlata","/images/gloves/specialist_gloves_specialist_webs_red.webp",453,315],
  ["Guantes de motorista · Transporte","/images/gloves/motorcycle_gloves_motorcycle_yellow_camo.webp",467,328],
  ["Guantes de motorista · Polígono","/images/gloves/motorcycle_gloves_motorcycle_trigrid_blue.webp",467,328],
  ["Guantes de conductor · slick_stitched_green_grey","/images/gloves/slick_gloves_slick_stitched_green_grey.webp",453,319],
  ["Guantes de conductor · slick_stitched_black_white","/images/gloves/slick_gloves_slick_stitched_black_white.webp",453,319],
  ["Vendas · Masacre","/images/gloves/leather_handwraps_handwrap_red_slaughter.webp",390,259],
  ["Vendas · Constrictor","/images/gloves/leather_handwraps_handwrap_leathery_snakeskin_orange.webp",390,259],
  ["Guantes de sabueso · Mordedura de serpiente","/images/gloves/studded_bloodhound_gloves_bloodhound_snakeskin_brass.webp",403,270],
  ["Guantes Hydra · operation_10_snakeskin_black","/images/gloves/studded_hydra_gloves_operation_10_snakeskin_black.webp",403,270],
  ["Guantes Broken Fang · Inestable","/images/gloves/studded_brokenfang_gloves_operation10_snakeskin_black.webp",403,270],
];

export const gloveShots: { caption: string; image: MediaAsset }[] = rows.map(
  ([caption, src, width, height]) => ({
    caption,
    image: {
      src,
      alt: "Imagen de inventario de unos guantes de Counter-Strike",
      width,
      height,
      source: steamSources["counter-strike-global-offensive"],
      credit: "Imagen de inventario del juego",
      license: "Material del juego © Valve",
    },
  }),
);

export const gloveEntry: Entry = {
  id: "cs-weapon-gloves",
  slug: "arma-guantes",
  name: "Guantes",
  category: "weapons",
  details: {},
  summary:
    "Objeto cosmético de Global Offensive y Counter-Strike 2: cambia los guantes que ves en primera persona y no afecta a la partida. Hay varios modelos, cada uno con sus propias pinturas.",
  appearances: games.map((gameId) => ({
    gameId,
    images: {
      original: {
        ...gloveShots[0].image,
        source: steamSources[gameId],
      },
    },
  })),
  sources: [steamSources["counter-strike-global-offensive"]],
};
