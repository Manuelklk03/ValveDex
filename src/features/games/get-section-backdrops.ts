import { dossierArt } from "@/data/dossier-art";
import { galleryShots } from "@/data/entry-gallery";
import { getGameSections } from "@/features/games/get-game-sections";
import { getSectionEntries } from "@/features/games/get-section-entries";
import { getEntryThumbnail } from "@/features/catalog/get-entries";

// App de Steam de cada juego: las capturas de la galería se reconocen por su fuente
const apps: Record<string, number> = {
  "half-life": 70,
  "half-life-opposing-force": 50,
  "half-life-blue-shift": 130,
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
  "counter-strike-source": 240,
  "counter-strike-2": 730,
};

// Fondo de la cabecera de cada apartado: una imagen apaisada distinta por apartado. «Mapas» conserva la del dossier;
// los demás toman una captura de sus propias fichas y, si no tienen, otra del juego que aún no se haya usado
export function getSectionBackdrops(gameId: string): Record<string, string> {
  const ofGame = galleryShots.filter(({ image }) =>
    image.source.url.includes(`/app/${apps[gameId]}/`),
  );
  const sections = getGameSections(gameId).map((section) => {
    const entries =
      section.id === "lore"
        ? []
        : getSectionEntries(gameId, section.id).map((item) => item.entry);
    const ids = new Set(entries.map((entry) => entry.id));
    const wide = [
      ...ofGame.filter((shot) => shot.ids.some((id) => ids.has(id))),
    ]
      .map((shot) => shot.image)
      .concat(
        entries.flatMap((entry) => getEntryThumbnail(entry, gameId) ?? []),
      )
      .filter((image) => image.width >= image.height * 1.4)
      .map((image) => image.src);
    return { id: section.id, wide };
  });

  const spare = [
    ...ofGame.map((shot) => shot.image.src),
    ...sections.flatMap((section) => section.wide),
  ];
  const used = new Set<string>();
  const result: Record<string, string> = {};
  const assign = (id: string, candidates: (string | undefined)[]) => {
    const src = candidates.find((value) => value && !used.has(value));
    if (!src) return;
    used.add(src);
    result[id] = src;
  };
  assign("maps", [dossierArt[gameId]?.backdrop]);
  for (const { id, wide } of sections)
    if (!result[id]) assign(id, [...wide, ...spare]);
  return result;
}
