// De las tomas de cada mapa (<carpeta>/<mod>/<mapa>_0.jpg y _1.jpg) elige la que más se ve, la guarda en
// public/images/levels/<juego>/<mapa>.webp y escribe src/data/levels/level-captures.ts. Las negras o lisas se descartan.
// Uso: node scripts/process-level-captures.mjs <carpeta de tomas> (con maps.json: [{chapter, map, game}])
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const root = process.argv[2];
const MODS = {
  "half-life": "valve",
  "half-life-opposing-force": "gearbox",
  "half-life-blue-shift": "bshift",
  "half-life-decay": "decay",
  "counter-strike-condition-zero-deleted-scenes": "czeror",
  "half-life-2": "hl2",
  "half-life-2-episode-one": "episodic",
  "half-life-2-episode-two": "ep2",
  portal: "portal",
  "portal-2": "portal2",
  "left-4-dead": "left4dead",
  "left-4-dead-2": "left4dead2",
};

// Cuánto hay que ver: variación de la luz; una pared o una pantalla en negro apenas tienen
const detail = async (file) => {
  const { channels } = await sharp(file).greyscale().stats();
  const edges = await sharp(file)
    .greyscale()
    .convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] })
    .stats();
  return {
    score: edges.channels[0].stdev * Math.min(channels[0].mean, 90),
    mean: channels[0].mean,
    stdev: channels[0].stdev,
  };
};

const captures = [];
const discarded = [];
for (const { chapter, map, game } of JSON.parse(
  readFileSync(`${root}/maps.json`),
)) {
  const shots = [0, 1]
    .map((k) => `${root}/${MODS[game]}/${map}_${k}.jpg`)
    .filter(existsSync);
  if (!shots.length) continue;
  const rated = await Promise.all(
    shots.map(async (file) => ({ file, ...(await detail(file)) })),
  );
  rated.sort((a, b) => b.score - a.score);
  const [best] = rated;
  if (best.mean < 6 || best.stdev < 9) {
    discarded.push(map);
    continue;
  }
  mkdirSync(`public/images/levels/${game}`, { recursive: true });
  const { width, height } = await sharp(best.file)
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 76 })
    .toFile(`public/images/levels/${game}/${map}.webp`);
  captures.push([chapter, map, game, width, height]);
}

writeFileSync(
  "src/data/levels/level-captures.ts",
  `// Generado por scripts/process-level-captures.mjs. No editar a mano.
// [capítulo, mapa, juego, ancho, alto] de la captura propia de cada nivel, hecha desde su punto de aparición
export const levelCaptures: [chapterId: string, mapFile: string, gameId: string, width: number, height: number][] = ${JSON.stringify(captures)};
`,
);
console.log(
  captures.length,
  "capturas;",
  discarded.length,
  "descartadas por no verse nada:",
  discarded.join(" "),
);
