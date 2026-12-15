import type { MediaAsset } from "@/domain/media-asset";
import { games } from "./games";

// Portadas de los juegos: la cápsula vertical de la tienda de Steam (400 × 600 px, WebP).
// Counter-Strike: Global Offensive usa la portada de la Wikipedia (Steam ya muestra la de Counter-Strike 2).
// Half-Life: Decay y Half-Life para Dreamcast no están en Steam ni tienen carátula libre: la lista usa su placa con el año.
const steamApps = {
  "half-life": 70,
  "half-life-opposing-force": 50,
  "half-life-blue-shift": 130,
  "sven-co-op": 225840,
  "half-life-2": 220,
  "half-life-2-episode-one": 380,
  "half-life-2-episode-two": 420,
  "half-life-alyx": 546560,
  "team-fortress-classic": 20,
  "team-fortress-2": 440,
  "left-4-dead": 500,
  "left-4-dead-2": 550,
  portal: 400,
  "portal-2": 620,
  "counter-strike": 10,
  "counter-strike-condition-zero": 80,
  "counter-strike-condition-zero-deleted-scenes": 100,
  "counter-strike-source": 240,
  "counter-strike-2": 730,
} as const;

export type CoverGameId =
  keyof typeof steamApps | "counter-strike-global-offensive";

const steamCovers: Record<keyof typeof steamApps, MediaAsset> =
  Object.fromEntries(
    Object.entries(steamApps).map(([gameId, app]) => {
      const game = games.find((candidate) => candidate.id === gameId);
      const owner = game?.developer ?? "Valve";
      return [
        gameId,
        {
          src: `/images/covers/${gameId}.webp`,
          alt: `Portada de ${game?.name ?? gameId}`,
          width: 400,
          height: 600,
          source: {
            title: `Cápsula de ${game?.name ?? gameId} en la tienda de Steam`,
            url: `https://store.steampowered.com/app/${app}`,
            kind: "official",
          },
          credit: `${owner}, cápsula original distribuida en la tienda de Steam, reducida a 400 × 600 px y convertida a WebP`,
          license: `Material © ${owner}`,
        },
      ];
    }),
  ) as Record<keyof typeof steamApps, MediaAsset>;

export const gameCovers: Record<CoverGameId, MediaAsset> = {
  ...steamCovers,
  "counter-strike-global-offensive": {
    src: "/images/covers/counter-strike-global-offensive.webp",
    alt: "Portada de Counter-Strike: Global Offensive",
    width: 258,
    height: 387,
    source: {
      title: "Carátula de Counter-Strike: Global Offensive en la Wikipedia",
      url: "https://en.wikipedia.org/wiki/File:CSGOcoverMarch2020.jpg",
      kind: "wiki",
    },
    credit:
      "Valve y Hidden Path Entertainment, carátula del juego (marzo de 2020) usada en la Wikipedia, convertida a WebP",
    license: "Material © Valve (uso legítimo en la Wikipedia)",
  },
};

// Portada de un juego, o undefined si no tiene (Decay y Dreamcast)
export function getGameCover(gameId: string): MediaAsset | undefined {
  return Object.entries(gameCovers).find(([id]) => id === gameId)?.[1];
}
