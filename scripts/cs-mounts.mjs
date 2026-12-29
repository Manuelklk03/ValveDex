// Dónde van el StatTrak y la etiqueta de nombre en cada arma de CS: el modelo de primera persona de CS:GO trae un
// hueso para cada pieza y el juego las une por él. Genera src/data/cs-mounts.ts.
// Uso: node scripts/cs-mounts.mjs <pak01_dir.vpk de CS:GO>
import { readFileSync, writeFileSync } from "node:fs";
import { openVpk } from "./lib/vpk.mjs";

const vpk = openVpk(process.argv[2]);
const skins = readFileSync("src/data/cs-skins.ts", "utf8");
const table = skins.slice(skins.indexOf("export const csModels"));
const weapons = [
  ...table.slice(0, table.indexOf("\n};")).matchAll(/^\s+"([a-z0-9_]+)": \[/gm),
].map((match) => match[1]);

const bones = (path) => {
  const b = vpk.read(path);
  if (!b) return [];
  const str = (o) => b.toString("latin1", o, b.indexOf(0, o));
  return Array.from({ length: b.readInt32LE(156) }, (_, n) => {
    const o = b.readInt32LE(160) + n * 216;
    const rows = [0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => b.readFloatLE(o + 96 + (r * 4 + c) * 4)),
    );
    return {
      name: str(o + b.readInt32LE(o)),
      poseToBone: [...rows, [0, 0, 0, 1]],
    };
  });
};
const mul = (a, b) =>
  a.map((row) =>
    [0, 1, 2, 3].map((c) => row.reduce((s, v, k) => s + v * b[k][c], 0)),
  );
// Inversa de una transformación rígida: giro traspuesto y posición deshecha
const invert = (m) => [
  ...[0, 1, 2].map((r) => [
    m[0][r],
    m[1][r],
    m[2][r],
    -(m[0][r] * m[0][3] + m[1][r] * m[1][3] + m[2][r] * m[2][3]),
  ]),
  [0, 0, 0, 1],
];
// Source (x, y, z) a glTF (x, z, -y)
const C = [
  [1, 0, 0, 0],
  [0, 0, 1, 0],
  [0, -1, 0, 0],
  [0, 0, 0, 1],
];
const toGltf = (m) => mul(mul(C, m), invert(C));

// El nombre del archivo del modelo, cuando no termina como el del arma
const SPECIAL = {
  m4a1_silencer: "rif_m4a1_s",
  usp_silencer: "pist_223",
  glock: "pist_glock18",
  cz75a: "pist_cz_75",
  m249: "mach_m249para",
};
const files = [...vpk.files.keys()].filter((key) =>
  /^models\/weapons\/v_(rif|pist|smg|snip|shot|mach)_[a-z0-9_]+\.mdl$/.test(
    key,
  ),
);
const parts = Object.fromEntries(
  ["stattrack", "uid"].map((p) => [p, bones(`models/weapons/${p}.mdl`)[0]]),
);

const out = {};
for (const weapon of weapons) {
  const path = SPECIAL[weapon]
    ? `models/weapons/v_${SPECIAL[weapon]}.mdl`
    : files.find((file) => file.endsWith(`_${weapon}.mdl`));
  const own = path ? bones(path) : [];
  const mounts = {};
  for (const [part, module] of Object.entries(parts)) {
    const bone = own.find((b) => b.name === module.name);
    if (!bone) continue;
    const m = toGltf(mul(invert(bone.poseToBone), module.poseToBone));
    // En columnas, como las lee Three.js
    mounts[part] = [0, 1, 2, 3].flatMap((c) =>
      m.map((row) => Math.round(row[c] * 1000) / 1000),
    );
  }
  if (Object.keys(mounts).length) out[weapon] = mounts;
  else console.error("sin huesos:", weapon, path ?? "(sin modelo)");
}

writeFileSync(
  "src/data/cs-mounts.ts",
  `// Generado por scripts/cs-mounts.mjs: matriz (en columnas) del StatTrak y de la etiqueta en cada arma. © Valve
export const csMounts: Record<
  string,
  { stattrack?: number[]; uid?: number[] }
> = ${JSON.stringify(out)};
`,
);
console.log(Object.keys(out).length, "de", weapons.length);
