import { entries } from "@/data/entries";
import { getEntryGallery } from "@/data/entry-gallery";

export type LoreScene = {
  src: string;
  alt: string;
  name: string;
  slug: string;
};

// Las capturas de capítulo ocupan la pantalla entera; las miniaturas de menú y los renders no sirven de fondo
const MIN_WIDTH = 900;

// Imagen de juego que acompaña a un párrafo del lore: la captura del capítulo o, para personas y objetos, la primera
// captura de su galería
export function getLoreScene(
  entryId: string,
  gameId: string,
): LoreScene | undefined {
  const entry = entries.find((candidate) => candidate.id === entryId);
  if (!entry) return undefined;
  const chapter =
    entry.category === "maps"
      ? entry.appearances.find((appearance) => appearance.gameId === gameId)
          ?.images?.original
      : undefined;
  const image =
    chapter && chapter.width >= MIN_WIDTH
      ? chapter
      : getEntryGallery(entry.id, gameId)[0]?.image;
  if (!image) return undefined;
  return { src: image.src, alt: image.alt, name: entry.name, slug: entry.slug };
}
