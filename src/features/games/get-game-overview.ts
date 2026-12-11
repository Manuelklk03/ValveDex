import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";
import {
  getEntriesByGameAndCategory,
  getEntryAppearance,
  getEntryThumbnail,
} from "@/features/catalog/get-entries";
import { gameSectionLayouts } from "@/data/game-section-layouts";
import { getSectionEntries } from "./get-section-entries";
import type { SectionStatus } from "./get-section-statuses";

export type SectionPreview = {
  // Imagen real de la primera ficha del apartado que la tiene
  thumbnail?: MediaAsset;
  // Los renders de modelos van sobre fondo transparente y se ajustan; las capturas llenan la tarjeta
  isCapture: boolean;
  // Modelo 3D de esa misma ficha, si lo tiene: gira en la sala al activarla
  model?: string;
};

// Miniatura de cada apartado, sacada de sus fichas: nada de imágenes inventadas
export function getSectionPreviews(
  gameId: string,
  statuses: SectionStatus[],
): Record<string, SectionPreview> {
  const previews: Record<string, SectionPreview> = {};
  // Una pieza distinta por sala: si una ficha (por ejemplo un mercenario) sale en dos apartados, la segunda sala
  // elige la siguiente con imagen en vez de repetir la misma
  const used = new Set<string>();
  for (const { section } of statuses) {
    if (section.id === "lore") continue;
    const entries = getSectionEntries(gameId, section.id).map(
      (item) => item.entry,
    );
    const withImage = entries
      .map((entry) => ({ entry, image: getEntryThumbnail(entry, gameId) }))
      .find((candidate) => candidate.image && !used.has(candidate.image.src));
    if (withImage?.image) used.add(withImage.image.src);
    if (withImage)
      previews[section.id] = {
        thumbnail: withImage.image,
        isCapture: section.id === "maps",
        model: getEntryAppearance(withImage.entry, gameId)?.images?.models
          ?.original,
      };
  }
  return previews;
}

// Cifras reales del juego, calculadas a partir de sus fichas
export function getGameStats(
  gameId: string,
  statuses: SectionStatus[],
): { label: string; value: number }[] {
  // Los juegos con apartados propios (Team Fortress, Left 4 Dead, Counter-Strike) cuentan con sus nombres
  const named = gameSectionLayouts[gameId] !== undefined;
  const nameOf = (id: string, fallback: string) =>
    (named &&
      statuses.find((status) => status.section.id === id)?.section.name) ||
    fallback;
  const count = (id: string) =>
    statuses.find((status) => status.section.id === id)?.entryNames.length ?? 0;
  // Sin repetir: en los juegos con equipos una misma ficha sale en «Personajes» y en «Enemigos»
  const total = new Set(statuses.flatMap((status) => status.entryNames)).size;
  return [
    { label: "Fichas", value: total },
    { label: nameOf("maps", "Capítulos"), value: count("maps") },
    { label: "Armas", value: count("weapons") },
    { label: nameOf("characters", "Personajes"), value: count("characters") },
    { label: nameOf("enemies", "Enemigos"), value: count("enemies") },
    { label: "Modos", value: count("modes") },
    { label: "Equipos", value: count("teams") },
  ].filter((stat) => stat.value > 0 || stat.label === "Fichas");
}

export type ChapterShot = { entry: Entry; image: MediaAsset };

// Capítulos del juego que tienen captura propia, en orden
export function getChapterShots(gameId: string): ChapterShot[] {
  return getEntriesByGameAndCategory(gameId, "maps").flatMap((entry) => {
    const image = getEntryThumbnail(entry, gameId);
    return image ? [{ entry, image }] : [];
  });
}
