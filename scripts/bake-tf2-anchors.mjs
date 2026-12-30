// Dónde nacen los efectos inusuales de cada arma de Team Fortress 2: los puntos «unusual_0»…«unusual_5» de su modelo
// (así los declara items_game.txt en «weapon_unusual_effects»), en el mismo espacio que su .glb. Un arma sin esos puntos
// no admite efectos. Genera src/data/tf2-anchors.ts. Uso: node scripts/bake-tf2-anchors.mjs "<steamapps/common>"
import { readFileSync, writeFileSync } from "node:fs";
import { openMount } from "./lib/vpk.mjs";

const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-tf2-anchors.mjs "<steamapps/common>"',
  );
const vpk = openMount(`${common}/Team Fortress 2`, ["tf", "hl2"]);
const models = [
  ...new Set(
    [
      ...readFileSync("src/data/tf2-weapons.ts", "utf8").matchAll(
        /"model":"([\w-]+)"/g,
      ),
    ].map((m) => m[1]),
  ),
];

const rows = [];
for (const name of models) {
  const mdl = [
    `models/weapons/c_models/${name}/${name}.mdl`,
    `models/weapons/c_models/${name}.mdl`,
    `models/workshop/weapons/c_models/${name}/${name}.mdl`,
    `models/workshop_partner/weapons/c_models/${name}/${name}.mdl`,
  ]
    .map((path) => vpk.read(path))
    .find(Boolean);
  if (!mdl) {
    console.log(name, "sin modelo");
    continue;
  }
  const i32 = (o) => mdl.readInt32LE(o);
  const matrix = (o) =>
    [0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => mdl.readFloatLE(o + (r * 4 + c) * 4)),
    );
  const points = [];
  for (let a = 0; a < i32(240); a++) {
    const at = i32(244) + a * 92;
    const text = at + i32(at);
    const label = mdl.toString("latin1", text, mdl.indexOf(0, text));
    const order = label.match(/^unusual_(\d)$/)?.[1];
    if (order === undefined) continue;
    // De espacio del hueso a espacio del modelo: la inversa de «pose a hueso» (rotación traspuesta)
    const toBone = matrix(i32(160) + i32(at + 8) * 216 + 96);
    const local = matrix(at + 12);
    const relative = [0, 1, 2].map((r) => local[r][3] - toBone[r][3]);
    const [x, y, z] = [0, 1, 2].map(
      (c) =>
        toBone[0][c] * relative[0] +
        toBone[1][c] * relative[1] +
        toBone[2][c] * relative[2],
    );
    // Source (Z arriba) a glTF (Y arriba), como el conversor de modelos
    points[order] = [x, z, -y].map((n) => Number(n.toFixed(2)));
  }
  const found = points.filter(Boolean);
  if (found.length) rows.push([name, found]);
  console.log(name, found.length);
}
writeFileSync(
  "src/data/tf2-anchors.ts",
  `// Generado por scripts/bake-tf2-anchors.mjs. © Valve
// Modelo del arma → puntos donde el juego pone sus efectos inusuales
export const tf2Anchors: Record<string, [number, number, number][]> = ${JSON.stringify(Object.fromEntries(rows), null, 2)};
`,
);
console.log(rows.length, "armas con puntos de efecto de", models.length);
