// Pinturas de guerra de Team Fortress 2: compone la textura de cada arma siguiendo las operaciones del propio juego
// (scripts/protodefs/proto_defs.vpd), una por arma, pintura y nivel de desgaste. Los valores que el juego sortea con la
// semilla (giro, desplazamiento, escala…) se fijan en un punto medio y no hay brillos: es una aproximación.
// Genera public/models/tf2/warpaints y src/data/tf2-warpaints.ts.
// Uso: node scripts/bake-tf2-warpaints.mjs "<steamapps/common>"
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openMount } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-tf2-warpaints.mjs "<steamapps/common>"',
  );
const root = `${common}/Team Fortress 2`;
const vpk = openMount(root, ["tf", "hl2"]);
const SIZE = 512;

// Lectura genérica de protobuf: [campo, número o bytes]
function pb(buf) {
  let p = 0;
  const out = [];
  const varint = () => {
    let value = 0;
    let shift = 1;
    let byte;
    do {
      byte = buf[p++];
      value += (byte & 127) * shift;
      shift *= 128;
    } while (byte & 128);
    return value;
  };
  while (p < buf.length) {
    const key = varint();
    const [field, wire] = [Math.floor(key / 8), key % 8];
    if (wire === 0) out.push([field, varint()]);
    else if (wire === 2) {
      const length = varint();
      out.push([field, buf.subarray(p, p + length)]);
      p += length;
    } else if (wire === 5) p += 4;
    else if (wire === 1) p += 8;
    else throw new Error(`protobuf: tipo ${wire}`);
  }
  return out;
}
const all = (buf, n) =>
  pb(buf)
    .filter(([field]) => field === n)
    .map(([, value]) => value);
// Valor de un parámetro: {9: "texto"}
const param = (buf, n) => {
  const node = all(buf, n)[0];
  return node && all(node, 9)[0]?.toString("latin1");
};

// El .vpd: secciones [tipo, número] con sus entradas [longitud, protobuf]
function sections(path) {
  const data = readFileSync(path);
  const out = {};
  let p = 0;
  const u32 = () => {
    p += 4;
    return data.readUInt32LE(p - 4);
  };
  while (p <= data.length - 8) {
    const [type, count] = [u32(), u32()];
    out[type] = Array.from({ length: count }, () => {
      const length = u32();
      p += length;
      return data.subarray(p - length, p);
    });
  }
  return out;
}
const defs = sections(`${root}/tf/scripts/protodefs/proto_defs.vpd`);
const header = (entry) => {
  const fields = pb(all(entry, 1)[0]);
  return {
    id: fields.find(([f]) => f === 1)?.[1],
    name: fields.find(([f]) => f === 2)?.[1].toString() ?? "",
  };
};
const operations = new Map(defs[7].map((e) => [header(e).name, e]));

const lang = (name) => {
  const data = readFileSync(
    `${root}/tf/resource/tf_proto_obj_defs_${name}.txt`,
  );
  const text = data.toString(data[0] === 0xff ? "utf16le" : "utf8");
  return new Map(
    [...text.matchAll(/"([^"\r\n]+)"[ \t]+"([^"\r\n]*)"/g)].map((m) => [
      m[1],
      m[2],
    ]),
  );
};
const [english, spanish] = [lang("english"), lang("spanish")];
// Nombre de la pintura: entrada del tipo 9 cuyo nombre interno es el de la operación
function paintName(kit) {
  const entry = defs[9].find((e) =>
    [kit, `kit_${kit}`, `workshop_${kit}`].includes(header(e).name),
  );
  if (!entry) return [kit, kit];
  const key = `9_${header(entry).id}_field { field_number: 2 }`;
  const en = english.get(key) ?? kit;
  return [en, spanish.get(key) ?? en];
}

const textures = new Map();
async function texture(path) {
  if (!textures.has(path)) {
    const data = vpk.read(`materials/${path.toLowerCase()}.vtf`);
    if (!data) throw new Error(`textura: ${path}`);
    const t = decodeVtf(data);
    textures.set(
      path,
      await sharp(Buffer.from(t.rgba), {
        raw: { width: t.width, height: t.height, channels: 4 },
      })
        .resize(SIZE, SIZE, { fit: "fill" })
        .raw()
        .toBuffer(),
    );
  }
  return textures.get(path);
}

// «a» o «a b» (el juego sortea entre los dos): el punto medio
const middle = (text, fallback) => {
  if (!text) return fallback;
  const numbers = text.trim().split(/\s+/).map(Number);
  return (numbers[0] + numbers.at(-1)) / 2;
};
const pixels = SIZE * SIZE;

async function lookup(node) {
  const source = await texture(param(node, 1));
  const black = middle(param(node, 4), 0) / 255;
  const white = middle(param(node, 5), 255) / 255;
  const gamma = middle(param(node, 6), 1);
  // Niveles, como en un editor de imagen
  const table = Float32Array.from({ length: 256 }, (_, v) => {
    // shortcut: con el blanco por debajo del negro se trata como umbral; invertirlo borraba toda la pintura
    const t = (v / 255 - black) / Math.max(white - black, 1e-6);
    return Math.min(1, Math.max(0, t)) ** gamma;
  });
  const scale = middle(param(node, 10), 1);
  const out = new Float32Array(pixels * 3);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const sx = Math.floor((((x / SIZE) * scale) % 1) * SIZE);
      const sy = Math.floor((((y / SIZE) * scale) % 1) * SIZE);
      const from = (sy * SIZE + sx) * 4;
      const to = (y * SIZE + x) * 3;
      for (let c = 0; c < 3; c++) out[to + c] = table[source[from + c]];
    }
  return out;
}

async function select(node) {
  const groups = await texture(param(node, 1));
  const values = all(node, 2).map((v) => Number(all(v, 9)[0].toString()));
  const out = new Float32Array(pixels * 3);
  for (let i = 0; i < pixels; i++)
    if (values.some((v) => Math.abs(groups[i * 4] - v) <= 8))
      out.fill(1, i * 3, i * 3 + 3);
  return out;
}

// Pegatina: se pone sobre la base en el paralelogramo de sus tres esquinas
async function sticker(node) {
  const base = await combine(all(node, 9)[0], (inputs) => inputs[0]);
  const image = await texture(param(all(node, 1)[0], 1));
  const corner = (n) => param(node, n).trim().split(/\s+/).map(Number);
  const [tl, tr, bl] = [corner(2), corner(3), corner(4)];
  const [ax, ay, bx, by] = [
    tr[0] - tl[0],
    tr[1] - tl[1],
    bl[0] - tl[0],
    bl[1] - tl[1],
  ];
  const area = ax * by - ay * bx || 1;
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const [dx, dy] = [x / SIZE - tl[0], y / SIZE - tl[1]];
      const u = (dx * by - dy * bx) / area;
      const v = (ax * dy - ay * dx) / area;
      if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      const from = (Math.floor(v * SIZE) * SIZE + Math.floor(u * SIZE)) * 4;
      const alpha = image[from + 3] / 255;
      const to = (y * SIZE + x) * 3;
      for (let c = 0; c < 3; c++)
        base[to + c] += (image[from + c] / 255 - base[to + c]) * alpha;
    }
  return base;
}

// Un nodo con entradas en el campo 11 (o 1), cada una con su etapa
async function combine(node, mix) {
  const inputs = [];
  for (const input of all(node, 11))
    for (const next of all(input, 1)) inputs.push(await stage(next));
  if (!inputs.length)
    for (const next of all(node, 1)) inputs.push(await stage(next));
  return mix(inputs);
}

// 1 textura, 2 sumar, 3 mezclar, 4 multiplicar, 5 seleccionar zonas, 6 pegatina
async function stage(buf) {
  const [kind, node] = pb(buf)[0];
  if (kind === 1) return lookup(node);
  if (kind === 5) return select(node);
  if (kind === 6) return sticker(node);
  return combine(node, (inputs) => {
    const out = Float32Array.from(inputs[0]);
    if (kind === 3) {
      const [, to, mask] = inputs;
      for (let i = 0; i < out.length; i++) out[i] += (to[i] - out[i]) * mask[i];
    } else
      for (const next of inputs.slice(1))
        for (let i = 0; i < out.length; i++)
          out[i] = kind === 4 ? out[i] * next[i] : out[i] + next[i];
    return out;
  });
}

// Modelo del arma → cómo se llama en las operaciones
const WEAPONS = {
  c_scattergun: "scattergun",
  c_rocketlauncher: "rocketlauncher",
  c_flamethrower: "flamethrower",
  c_grenadelauncher: "grenadelauncher",
  c_stickybomb_launcher: "stickybomblauncher",
  c_minigun: "minigun",
  c_wrench: "wrench",
  c_medigun: "medigun",
  c_sniperrifle: "sniperrifle",
  c_knife: "knife",
  c_smg: "smg",
  c_pistol: "pistol",
  c_revolver: "revolver",
  c_shotgun: "shotgun",
};
const COLLECTIONS = [
  "teufort",
  "powerhouse",
  "harvest",
  "craftsmann",
  "pyroland",
  "gentlemanne",
  "concealedkiller",
];

// El material del .glb que la pintura sustituye
const materialOf = (model) => {
  const data = readFileSync(`public/models/tf2/weapons/${model}.glb`);
  const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)));
  return (
    json.materials.find((m) => m.name?.endsWith(model))?.name ??
    json.materials[0].name
  );
};

mkdirSync("public/models/tf2/warpaints", { recursive: true });
const data = {};
const only = process.argv[3];
for (const [model, weapon] of Object.entries(WEAPONS)) {
  if (only && model !== only) continue;
  const paints = [];
  for (const collection of COLLECTIONS) {
    if (paints.length === 5) break;
    const names = [...operations.keys()].filter(
      (n) =>
        n.startsWith(`${collection}_${weapon}_`) &&
        n.endsWith("_wear_level_1_operation"),
    );
    for (const first of names) {
      const kit = first.slice(
        collection.length + weapon.length + 2,
        -"_wear_level_1_operation".length,
      );
      try {
        for (let wear = 1; wear <= 5; wear++) {
          const entry = operations.get(
            `${collection}_${weapon}_${kit}_wear_level_${wear}_operation`,
          );
          const result = await stage(all(all(entry, 2)[0], 1)[0]);
          await sharp(
            Buffer.from(
              Uint8Array.from(result, (v) => Math.round(Math.min(1, v) * 255)),
            ),
            { raw: { width: SIZE, height: SIZE, channels: 3 } },
          )
            .webp({ quality: 80 })
            .toFile(`public/models/tf2/warpaints/${model}-${kit}-${wear}.webp`);
        }
        paints.push([kit, ...paintName(kit)]);
        break;
      } catch (error) {
        console.log(model, kit, error.message);
      }
    }
    textures.clear();
  }
  data[model] = { material: materialOf(model), paints };
  console.log(model, paints.map((p) => p[2]).join(", "));
}
// Con un arma suelta (segundo argumento) solo se prueba: no se reescriben los datos
if (!only)
  writeFileSync(
    "src/data/tf2-warpaints.ts",
    `// Generado por scripts/bake-tf2-warpaints.mjs. © Valve
// Modelo del arma → material que se sustituye y pinturas [id, nombre en inglés, en español]
export const tf2Warpaints: Record<string, { material: string; paints: [id: string, en: string, es: string][] }> = ${JSON.stringify(data, null, 2)};
`,
  );
