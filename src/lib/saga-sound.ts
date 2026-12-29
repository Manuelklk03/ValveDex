import { sagaMusic } from "@/data/saga-music";

// Aviso para lo que no es un enlace (los cajones 3D del archivero). `detail`: slug de la saga, o null al salir
export const SAGA_HOVER_EVENT = "valvedex:saga-hover";

export function announceSagaHover(slug: string | null) {
  window.dispatchEvent(new CustomEvent(SAGA_HOVER_EVENT, { detail: slug }));
}

// Saga que señala un elemento: una zona marcada o un enlace a la página de su universo (no a sus juegos)
export function sagaFromTarget(
  marked: string | undefined,
  pathname: string | undefined,
): string | null {
  const slug =
    marked ?? pathname?.match(/^(?:\/en)?\/universos\/([^/]+)\/?$/)?.[1];
  return slug && slug in sagaMusic ? slug : null;
}
