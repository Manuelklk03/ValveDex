import type { LevelDetail } from "@/domain/level";
import { episodeLevels } from "./levels/half-life-2-episodes";
import { levelDescriptions } from "./levels/level-descriptions";
import { halfLife2LevelsPart3 } from "./levels/half-life-2-part3";
import { portalLevels } from "./levels/portal-levels";

// Fichas de nivel escritas a mano con fuente. Los niveles sin ficha siguen apareciendo en su capítulo,
// y todos reciben además los personajes, enemigos y armas que su mapa coloca (levels/map-entities.ts).
const baseDetails: LevelDetail[] = [
  ...halfLife2LevelsPart3,
  ...episodeLevels,
  ...portalLevels,
];

// La descripción de una wiki sustituye al resumen automático del mapa y añade su fuente a las que ya había
const merged = new Map(
  baseDetails.map((detail) => [
    `${detail.chapterId}/${detail.mapFile}`,
    detail,
  ]),
);
for (const [
  chapterId,
  mapFile,
  name,
  text,
  url,
  spoiler,
] of levelDescriptions) {
  const key = `${chapterId}/${mapFile}`;
  const detail = merged.get(key);
  merged.set(key, {
    ...detail,
    chapterId,
    mapFile,
    ...(name && { name }),
    // Si destripa la historia, a la vista queda un aviso y el texto va oculto
    summary: spoiler
      ? "Tramo de los capítulos finales: su descripción destripa la historia y está oculta."
      : text,
    ...(spoiler && {
      paragraphs: [...(detail?.paragraphs ?? []), { text, spoiler: true }],
    }),
    sources: [
      ...(detail?.sources ?? []),
      {
        title: url.includes("strategywiki")
          ? "StrategyWiki"
          : "Fandom, wiki de la comunidad",
        url,
        kind: "wiki",
      },
    ],
  });
}

export const levelDetails: LevelDetail[] = [...merged.values()];
