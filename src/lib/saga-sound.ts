import {
  valveTracks,
  gameTracks,
  sagaNames,
  type Track,
} from "@/data/saga-music";

// Aviso para lo que no es un enlace (los cajones 3D del archivero). `detail`: clave de la lista, o null
export const SAGA_HOVER_EVENT = "valvedex:saga-hover";

export function announceSagaHover(key: string | null) {
  window.dispatchEvent(new CustomEvent(SAGA_HOVER_EVENT, { detail: key }));
}

// Qué suena en una dirección (sin prefijo de idioma): «valve», el universo o «universo/juego».
// null: la página no cambia la música (fichas, créditos…)
export function musicKeyFromPath(pathname: string): string | null {
  const path = pathname.replace(/^\/(es|en)(?=\/|$)/, "") || "/";
  if (path === "/" || /^\/valve(\/|$)/.test(path)) return "valve";

  const [, saga, game] =
    path.match(/^\/universos\/([^/]+)(?:\/([^/]+))?/) ?? [];
  if (!saga || !(saga in sagaNames)) return null;
  return game ? `${saga}/${game}` : saga;
}

// Las pistas de una clave. Un juego sin música propia oye las de su universo
export function tracksFor(key: string): Track[] {
  if (key === "valve") return valveTracks;
  const own = gameTracks[key];
  if (own?.length) return own;
  const saga = key.split("/")[0];
  return Object.entries(gameTracks)
    .filter(([game]) => game.startsWith(`${saga}/`))
    .flatMap(([, tracks]) => tracks);
}

// Dentro del mismo universo no se corta la canción que suena: la lista nueva espera a que acabe
export function sameUniverse(a: string, b: string): boolean {
  return a.split("/")[0] === b.split("/")[0];
}

export function musicName(key: string): string {
  return key === "valve" ? "Valve" : (sagaNames[key.split("/")[0]] ?? "");
}

// Baraja sin repetir: el carrusel pasa por todas antes de volver a empezar
export function shuffle<T>(list: readonly T[], random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
