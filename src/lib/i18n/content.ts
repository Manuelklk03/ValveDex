// El diccionario del contenido pesa cientos de KB: este módulo solo se importa desde el servidor
import content from "@/i18n/en/content.json";
import {
  createTranslator,
  english,
  type Locale,
  type Translate,
} from "./translate";

const dictionary: Record<string, string> = { ...english, ...content };

type Rule = [RegExp, (match: string[], t: Translate) => string];

// Textos que salen de una plantilla (créditos de imágenes, mapas sacados de los juegos…): una regla en vez de cientos de líneas
const rules: Rule[] = [
  // Niveles de Portal generados desde los mapas
  [
    /^El archivo del mapa coloca (.+)\.$/,
    ([, names], t) => {
      const list = names.split(/, | y /).map((name) => t(name));
      const last = list.pop();
      return `The map file places ${list.length ? `${list.join(", ")} and ${last}` : last}.`;
    },
  ],
  [
    /^Cámaras? (\d\d)(?: y (\d\d))?( \(avanzada\))?$/,
    ([, first, second, advanced]) =>
      `${second ? `Chambers ${first} and ${second}` : `Chamber ${first}`}${advanced ? " (advanced)" : ""}`,
  ],
  [
    /^Render propio del modelo (\S+) del port de fans para PC, no de la versión de PlayStation 2$/,
    ([, file]) =>
      `Our own render of the model ${file} from the PC fan port, not the PlayStation 2 version`,
  ],
  [
    /^(.+), modelo (\d+) de (\d+) en (.+)$/,
    ([, name, n, total, game], t) =>
      `${t(name)}, model ${n} of ${total} in ${t(game)}`,
  ],
  [
    /^Captura propia del mapa (\S+) en el port de fans para PC, no en la versión de PlayStation 2$/,
    ([, map]) =>
      `Our own capture of the map ${map} in the PC fan port, not the PlayStation 2 version`,
  ],
  [
    /^Cartelera de la campaña (.+)$/,
    ([, name], t) => `${t(name)} campaign poster`,
  ],
  [/^Ilustración del modo (.+)$/, ([, name], t) => `${t(name)} mode artwork`],
  [/^Icono del modo (.+)$/, ([, name], t) => `${t(name)} mode icon`],
  [
    /^(.+) en la mano en (.+)$/,
    ([, name, game], t) => `${t(name)} held in ${game}`,
  ],
  [/^(.+), modelo del juego$/, ([, name], t) => `${t(name)}, in-game model`],
  [/^(.+), pose: (.+)$/, ([, name, pose], t) => `${t(name)}, pose: ${t(pose)}`],
  [
    /^(.+) con el modelo original de (.+)$/,
    ([, name, game], t) => `${t(name)} with the original ${game} model`,
  ],
  [
    /^(.+) con el modelo del High Definition Pack$/,
    ([, name], t) => `${t(name)} with the High Definition Pack model`,
  ],
  [
    /^(.+), con el modelo de (.+)$/,
    ([, name, game], t) => `${t(name)}, with the ${game} model`,
  ],
  [/^Portada de (.+)$/, ([, game]) => `${game} cover`],
  [
    /^(\S+) - SDK de Half-Life \(Valve\)$/,
    ([, name]) => `${name} - Half-Life SDK (Valve)`,
  ],
  [
    /^(\S+) - Source SDK 2013 de Valve$/,
    ([, name]) => `${name} - Valve's Source SDK 2013`,
  ],
  [
    /^Render propio del modelo del juego \((.+)\)$/,
    ([, game]) => `Our own render of the in-game model (${game})`,
  ],
  [
    /^Render propio del modelo (\S+), empaquetado en el mapa (\S+)$/,
    ([, file, map]) =>
      `Our own render of the model ${file}, packed inside the map ${map}`,
  ],
  [
    /^Render propio del modelo (.+)$/,
    ([, file]) => `Our own render of the model ${file}`,
  ],
  [
    /^también como modelo 3D \(\.glb\) convertido del (juego|mismo archivo)$/,
    ([, from]) =>
      `also as a 3D model (.glb) converted from the ${from === "juego" ? "game" : "same file"}`,
  ],
  [
    /^Imagen de inventario del juego \((.+)\)$/,
    ([, file]) => `In-game inventory image (${file})`,
  ],
  [
    /^Imagen de inventario del agente \((.+)\) de los archivos del juego; recortada y convertida a WebP$/,
    ([, name]) =>
      `Agent inventory image (${name}) from the game files; cropped and converted to WebP`,
  ],
  [
    /^Miniatura del juego \((.+)\)$/,
    ([, file]) => `In-game thumbnail (${file})`,
  ],
  [
    /^Plano cenital del juego \((.+)\)$/,
    ([, file]) => `In-game overhead map (${file})`,
  ],
  [
    /^Captura propia del mapa (\S+) del port de fans para PC, no de la versión de PlayStation 2$/,
    ([, map]) =>
      `Our own screenshot of map ${map} from the PC fan port, not the PlayStation 2 version`,
  ],
  [
    /^Captura propia del mapa (\S+) \(brillo aumentado\)$/,
    ([, map]) => `Our own screenshot of map ${map} (brightened)`,
  ],
  [
    /^Captura propia del mapa (\S+)$/,
    ([, map]) => `Our own screenshot of map ${map}`,
  ],
  [/^(.+), captura del juego$/, ([, name], t) => `${t(name)}, game screenshot`],
  [/^Captura propia de (.+)$/, ([, game]) => `Our own screenshot of ${game}`],
  [/^Captura oficial de (.+)$/, ([, game]) => `Official screenshot of ${game}`],
  [
    /^Captura de ((?:Half-Life|Counter-Strike|Portal|Team Fortress|Left 4 Dead)[^,.]*)$/,
    ([, game]) => `Screenshot of ${game}`,
  ],
  [
    /^Cápsula de (.+) en la tienda de Steam$/,
    ([, game]) => `${game} capsule on the Steam store`,
  ],
  [/^Cargador de (\d+) balas$/, ([, n]) => `${n}-round magazine`],
  [
    /^Mapa de combate multijugador de Opposing Force, incluido en el juego como (\S+)\.$/,
    ([, map]) =>
      `Opposing Force multiplayer deathmatch map, shipped with the game as ${map}.`,
  ],
  [
    /^Mapa de (.+?) de Team Fortress 2, incluido en el juego como (\S+?)\.( Es su versión de evento\.)?$/,
    ([, mode, map, event], t) =>
      `Team Fortress 2 ${t(mode)} map, shipped with the game as ${map}.${event ? " This is its event version." : ""}`,
  ],
  [
    /^En Condition Zero el archivo del mapa es (\S+)\.$/,
    ([, map]) => `In Condition Zero the map file is ${map}.`,
  ],
];

export function createContentTranslator(locale: Locale): Translate {
  const base = createTranslator(locale, dictionary);
  if (locale === "es") return base;

  const translate: Translate = (text, values) => {
    if (values || text in dictionary) return base(text, values);
    // Un crédito son varias frases unidas: cada una se traduce por separado
    if (text.includes(" · "))
      return text
        .split(" · ")
        .map((part) => translate(part))
        .join(" · ");
    for (const [pattern, write] of rules) {
      const match = text.match(pattern);
      if (match) return write(match, translate);
    }
    return text;
  };
  return translate;
}

// Claves que el código usa para comparar, enlazar u ordenar: nunca se traducen
const literal = new Set([
  "id",
  "slug",
  "src",
  "href",
  "url",
  "kind",
  "category",
  "type",
  "status",
  "gameId",
  "gameIds",
  "universeId",
  "universeIds",
  "ids",
  "eraId",
]);

// Copia con todos los textos traducidos, para lo que se entrega a un componente de navegador
export function translateDeep<T>(t: Translate, value: T): T {
  if (typeof value === "string") return t(value) as T;
  if (Array.isArray(value))
    return value.map((item: unknown) => translateDeep(t, item)) as T;
  if (!value || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      literal.has(key) ? item : translateDeep(t, item),
    ]),
  ) as T;
}
