import { entityEntries } from "@/data/levels/entity-entries";
import { mapEntities } from "@/data/levels/map-entities";
import { levelDetails } from "@/data/level-details";
import { levelCaptures } from "@/data/levels/level-captures";
import { steamSources } from "@/data/steam-sources";
import type { MediaAsset } from "@/domain/media-asset";
import type { Entry } from "@/domain/entry";
import type { Level, LevelLinks } from "@/domain/level";
import { getEntries, getEntryById, getEntryBySlug } from "./get-entries";

const detailsByKey = new Map(
  levelDetails.map((detail) => [
    `${detail.chapterId}/${detail.mapFile}`,
    detail,
  ]),
);

const capturesByKey = new Map<string, MediaAsset>(
  levelCaptures.map(([chapterId, mapFile, gameId, width, height]) => [
    `${chapterId}/${mapFile}`,
    {
      src: `/images/levels/${gameId}/${mapFile}.webp`,
      alt: `Captura propia del mapa ${mapFile}`,
      width,
      height,
      source:
        gameId === "half-life-decay"
          ? {
              title: "Half-Life: Decay, port de fans para PC (ModDB)",
              url: "https://www.moddb.com/games/half-life-decay/downloads",
              kind: "community",
            }
          : steamSources[gameId],
      // Decay no salió en PC: sus capturas son del port de fans
      credit:
        gameId === "half-life-decay"
          ? `Captura propia del mapa ${mapFile} en el port de fans para PC, no en la versión de PlayStation 2`
          : `Captura propia del mapa ${mapFile}`,
      license: "Material del juego © Valve",
    },
  ]),
);

function unique(ids: string[]): string[] {
  return [...new Set(ids)];
}

// Las fichas que un mapa coloca según su lista de entidades. Solo cuentan las fichas que existen
// y que aparecen en el juego del capítulo (los episodios no tienen todas las de Half-Life 2).
function getGeneratedLinks(chapter: Entry, mapFile: string): LevelLinks {
  const gameId = chapter.appearances[0]?.gameId;
  const table = entityEntries[gameId ?? ""] ?? {};
  const links: LevelLinks = { characterIds: [], weaponIds: [], enemyIds: [] };

  for (const className of Object.keys(mapEntities[mapFile] ?? {})) {
    const link = table[className];
    const entry = link ? getEntryById(link.entryId) : undefined;

    if (
      !link ||
      entry?.category !== link.category ||
      !entry.appearances.some((appearance) => appearance.gameId === gameId)
    ) {
      continue;
    }

    const target =
      link.category === "characters"
        ? links.characterIds
        : link.category === "weapons"
          ? links.weaponIds
          : links.enemyIds;
    target.push(link.entryId);
  }

  return links;
}

// Los niveles de un capítulo, en el orden de sus archivos de mapa
export function getChapterLevels(chapter: Entry): Level[] {
  // Un mapa multijugador (sin capítulo) es un solo archivo: no tiene páginas de nivel
  if (chapter.category !== "maps" || chapter.details.chapter === undefined) {
    return [];
  }

  const { mapFiles } = chapter.details;

  return mapFiles.map((mapFile, index) => {
    const detail = detailsByKey.get(`${chapter.id}/${mapFile}`);
    const generated = getGeneratedLinks(chapter, mapFile);
    const links: LevelLinks = {
      characterIds: unique([
        ...(detail?.characterIds ?? []),
        ...generated.characterIds,
      ]),
      weaponIds: unique([...(detail?.weaponIds ?? []), ...generated.weaponIds]),
      enemyIds: unique([...(detail?.enemyIds ?? []), ...generated.enemyIds]),
    };

    return {
      mapFile,
      order: index + 1,
      total: mapFiles.length,
      title: detail?.name ?? `Nivel ${index + 1}`,
      detail,
      images: detail?.images?.length
        ? detail.images
        : [capturesByKey.get(`${chapter.id}/${mapFile}`)].filter(
            (image) => image !== undefined,
          ),
      links,
      fromGameFiles:
        generated.characterIds.length +
          generated.weaponIds.length +
          generated.enemyIds.length >
        0,
    };
  });
}

export function getLevelPage(chapterSlug: string, mapFile: string) {
  const chapter = getEntryBySlug(chapterSlug);
  if (!chapter) return undefined;

  const levels = getChapterLevels(chapter);
  const index = levels.findIndex((level) => level.mapFile === mapFile);
  if (index === -1) return undefined;

  return {
    chapter,
    level: levels[index],
    previous: levels[index - 1],
    next: levels[index + 1],
  };
}

// Una ruta estática por cada nivel de cada capítulo
export function getLevelPaths(): { entrySlug: string; levelSlug: string }[] {
  return getEntries().flatMap((entry) =>
    getChapterLevels(entry).map((level) => ({
      entrySlug: entry.slug,
      levelSlug: level.mapFile,
    })),
  );
}

// Las fichas de personajes, armas y enemigos que enlaza un nivel
export function getLevelEntries(level: Level) {
  const resolve = (ids: string[]) =>
    ids.flatMap((id) => {
      const entry = getEntryById(id);
      return entry ? [entry] : [];
    });

  return {
    characters: resolve(level.links.characterIds),
    weapons: resolve(level.links.weaponIds),
    enemies: resolve(level.links.enemyIds),
  };
}
