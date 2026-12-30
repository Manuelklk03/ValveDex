// Sombreros pintables de Team Fortress 2: su modelo en public/models/tf2/cosmetics y, por cada material teñible, la textura
// sin pintar y con cinco pinturas del juego (mezcla por el canal alfa, como $blendtintbybasealpha). No reproduce brillos
// ni efectos inusuales. Genera src/data/tf2-cosmetics.ts.
// Uso: node scripts/bake-tf2-cosmetics.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openMount } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-tf2-cosmetics.mjs "<steamapps/common>"',
  );
const root = `${common}/Team Fortress 2`;
const vpk = openMount(root, ["tf", "hl2"]);
const disk = (path) => readFileSync(`${root}/tf/${path}`);
const decode = (data) =>
  data.toString(data[0] === 0xff && data[1] === 0xfe ? "utf16le" : "utf8");

// KeyValues de Valve: claves repetidas se funden y las condiciones [$X360] se ignoran
function parse(source) {
  const tokens = source.matchAll(
    /\/\/[^\n]*|\[[^\]\n]*\]|"((?:[^"\\]|\\.)*)"|([{}])|([^\s{}"]+)/g,
  );
  const next = () => {
    for (let step = tokens.next(); !step.done; step = tokens.next()) {
      const [all, quoted, brace, bare] = step.value;
      if (all.startsWith("//") || /^\[\$|^\[!/.test(all)) continue;
      return brace ? { brace } : { text: quoted ?? bare };
    }
  };
  const object = () => {
    const result = {};
    for (;;) {
      const key = next();
      if (!key || key.brace === "}") return result;
      const value = next();
      const name = key.text;
      if (value.brace === "{")
        result[name] = merge(result[name] ?? {}, object());
      else result[name] = value.text;
    }
  };
  return object();
}
function merge(a, b) {
  const result = { ...a };
  for (const [key, value] of Object.entries(b))
    result[key] =
      typeof value === "object" && typeof result[key] === "object"
        ? merge(result[key], value)
        : value;
  return result;
}

const game = parse(decode(disk("scripts/items/items_game.txt"))).items_game;
const lang = (name) =>
  Object.fromEntries(
    Object.entries(
      parse(decode(disk(`resource/tf_${name}.txt`))).lang.Tokens,
    ).map(([key, value]) => [key.toLowerCase(), value]),
  );
const [english, spanish] = [lang("english"), lang("spanish")];
const full = (item) =>
  merge(
    (item.prefab ?? "")
      .split(" ")
      .filter(Boolean)
      .reduce((all, p) => merge(all, full(game.prefabs[p] ?? {})), {}),
    item,
  );
const items = Object.values(game.items).map(full);

// [clase en el juego, rótulo, sombreros preferidos (nombre interno)]
const CLASSES = [
  ["scout", "Scout"],
  ["soldier", "Soldier"],
  ["pyro", "Pyro"],
  ["demoman", "Demoman"],
  ["heavy", "Heavy"],
  ["engineer", "Engineer"],
  ["medic", "Medic"],
  ["sniper", "Sniper"],
  ["spy", "Spy"],
];
const MODEL_DIR = { demoman: "demo" };
const PAINTS = [1, 13, 14, 11, 15].map((n) => {
  const item = items.find((i) => i.name === `Paint Can ${n}`);
  const rgb = Number(item.attributes["set item tint RGB"].value);
  const token = item.item_name.slice(1).toLowerCase();
  return {
    id: `paint${n}`,
    rgb: [(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255],
    en: english[token],
    es: spanish[token] ?? english[token],
  };
});

const vmtValue = (vmt, key) =>
  vmt.match(
    new RegExp(`"?\\$${key}"?\\s+"?\\{?\\[?\\s*([^"}\\]\\n]+)`, "i"),
  )?.[1];

const materialNames = (glb) => {
  const data = readFileSync(glb);
  const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)));
  return json.materials.map((m) => m.name);
};

// Hornea un material en `<prefijo>-base.webp` y, si admite pintura, en una textura por pintura. Dice si la admite
async function bakeMaterial(name, folder, prefix) {
  // Algunos modelos nombran el material sin su carpeta: se busca en la del sombrero
  const vmt = (
    vpk.read(`materials/${name}.vmt`) ??
    vpk.read(`materials/${folder}/${name}.vmt`)
  )?.toString("latin1");
  const base = vmt && vmtValue(vmt, "basetexture")?.trim();
  if (!base) return;
  const vtf = vpk.read(
    `materials/${base.replace(/\\/g, "/").replace(/\.vtf$/i, "")}.vtf`,
  );
  if (!vtf) return;
  const texture = decodeVtf(vtf);
  const paintable = /ItemTintColor/i.test(vmt);
  const blend = vmtValue(vmt, "blendtintbybasealpha")?.trim() === "1";
  const over = Number(vmtValue(vmt, "blendtintcoloroverbase") ?? 0);
  const plain = (paintable &&
    vmtValue(vmt, "colortint_base")?.trim().split(/\s+/).map(Number)) || [
    255, 255, 255,
  ];
  for (const [suffix, tint] of [
    ["base", plain],
    ...(paintable ? PAINTS.map((p) => [p.id, p.rgb]) : []),
  ]) {
    const out = Buffer.alloc(texture.width * texture.height * 3);
    for (let i = 0; i < texture.width * texture.height; i++) {
      const alpha = blend ? texture.rgba[i * 4 + 3] / 255 : 1;
      for (let c = 0; c < 3; c++) {
        const color = texture.rgba[i * 4 + c];
        const multiplied = (color * tint[c]) / 255;
        const target = multiplied + (tint[c] - multiplied) * over;
        out[i * 3 + c] = Math.round(color + (target - color) * alpha);
      }
    }
    await sharp(out, {
      raw: { width: texture.width, height: texture.height, channels: 3 },
    })
      .resize(512, 512, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(`${prefix}-${suffix}.webp`);
  }
  return paintable;
}

const convert = (model, glb, skin) =>
  execFileSync(
    "node",
    ["scripts/source-mdl-to-glb.mjs", root, "tf", model, glb, "", skin],
    { env: { ...process.env, GLB_TEXTURE_MAX: "512" }, stdio: "pipe" },
  );

// Materiales del sombrero en los dos equipos: [índice, material del modelo RED, admite pintura]
async function bake(id, model, glb) {
  // La piel 1 es la azul; si el modelo solo tiene una, los dos equipos comparten textura
  const blueGlb = join(tmpdir(), `${id}-blu.glb`);
  let blue;
  try {
    convert(model, blueGlb, "1");
    blue = materialNames(blueGlb);
  } catch {
    blue = materialNames(glb);
  }
  // Los dos equipos se emparejan por posición: si no coinciden en número, BLU usaría texturas de otra pieza
  if (blue.length !== materialNames(glb).length)
    throw new Error(`${id}: RED y BLU no tienen los mismos materiales`);
  const folder = model.slice(0, model.lastIndexOf("/"));
  const materials = [];
  for (const [index, name] of materialNames(glb).entries()) {
    const prefix = `public/models/tf2/cosmetics/${id}-${index}`;
    const paintable = await bakeMaterial(name, folder, `${prefix}-red`);
    const other = await bakeMaterial(blue[index], folder, `${prefix}-blu`);
    if (paintable === undefined || other === undefined) continue;
    materials.push([index, name, paintable && other]);
  }
  return materials;
}

// Silueta suavizada del primer fotograma de la llama, rayo y corazón: las texturas de los efectos inusuales
async function effects() {
  mkdirSync("public/models/tf2/effects", { recursive: true });
  const image = (path) => {
    const t = decodeVtf(vpk.read(`materials/${path}.vtf`));
    return sharp(Buffer.from(t.rgba), {
      raw: { width: t.width, height: t.height, channels: 4 },
    });
  };
  await image("effects/heart")
    .webp()
    .toFile("public/models/tf2/effects/heart.webp");
  // El rayo viene en blanco sobre negro: la luminosidad pasa a ser la transparencia
  const white = (alpha, width, height) =>
    sharp({ create: { width, height, channels: 3, background: "#fff" } })
      .joinChannel(alpha, { raw: { width, height, channels: 1 } })
      .webp();
  const ray = await image("effects/god_ray").extractChannel(0).raw().toBuffer();
  await white(ray, 256, 256).toFile("public/models/tf2/effects/ray.webp");
  // Brillo redondo para las partículas de armas y burlas
  const size = 128;
  const glow = Uint8Array.from({ length: size * size }, (_, i) => {
    const d = Math.hypot((i % size) - 63.5, Math.floor(i / size) - 63.5) / 64;
    return Math.round(255 * Math.max(0, 1 - d) ** 1.6);
  });
  await white(Buffer.from(glow), size, size).toFile(
    "public/models/tf2/effects/glow.webp",
  );
  const frame = await image("particle/flamethrowerfire/flamethrowerfire102")
    .extract({ left: 0, top: 0, width: 102, height: 100 })
    .extractChannel(3)
    .raw()
    .toBuffer();
  // En un segundo paso (sharp aplica antes el margen que la extracción): margen negro para que el desenfoque no corte
  const { data: shape } = await sharp(frame, {
    raw: { width: 102, height: 100, channels: 1 },
  })
    .resize(96, 96, { fit: "fill" })
    .extend({ top: 16, bottom: 16, left: 16, right: 16, background: "#000" })
    .blur(3)
    .linear(1.7, 0)
    .extractChannel(0)
    .raw()
    .toBuffer({ resolveWithObject: true });
  await white(shape, 128, 128).toFile("public/models/tf2/effects/flame.webp");
  return named([
    ["flame", 13],
    ["ray", 17],
    ["heart", 19],
  ]);
}

function named(list) {
  return list.map(([id, n]) => [
    id,
    english[`attrib_particle${n}`],
    spanish[`attrib_particle${n}`] ?? english[`attrib_particle${n}`],
  ]);
}

mkdirSync("public/models/tf2/cosmetics", { recursive: true });
const rows = [];
for (const [cls, label] of CLASSES) {
  const dir = `models/player/items/${MODEL_DIR[cls] ?? cls}/`;
  const found = items.filter(
    (i) =>
      (i.item_slot === "head" || i.prefab?.includes("hat")) &&
      i.capabilities?.paintable === "1" &&
      !i.holiday_restriction &&
      i.model_player?.startsWith(dir) &&
      Object.keys(i.used_by_classes ?? {}).join() === cls &&
      english[i.item_name?.slice(1).toLowerCase()],
  );
  let taken = 0;
  for (const item of found) {
    if (taken === 2) break;
    const id = item.model_player.split("/").pop().replace(".mdl", "");
    const glb = `public/models/tf2/cosmetics/${id}.glb`;
    try {
      convert(item.model_player, glb, "0");
    } catch {
      continue;
    }
    // Vienen tumbados en la pose de referencia
    execFileSync("node", ["scripts/orient-glb.mjs", glb, "x90"]);
    const materials = await bake(id, item.model_player, glb);
    if (!materials.some(([, , paintable]) => paintable)) continue;
    const token = item.item_name.slice(1).toLowerCase();
    rows.push([
      id,
      label,
      english[token],
      spanish[token] ?? english[token],
      materials,
    ]);
    taken++;
  }
}
// Fuera lo horneado de sombreros que no han entrado en la lista
const kept = new Set(rows.map(([id]) => id));
for (const file of readdirSync("public/models/tf2/cosmetics"))
  if (!kept.has(file.split(/[.-]/)[0]))
    unlinkSync(`public/models/tf2/cosmetics/${file}`);
writeFileSync(
  "src/data/tf2-cosmetics.ts",
  `// Generado por scripts/bake-tf2-cosmetics.mjs. © Valve
export const tf2Paints: [id: string, en: string, es: string, rgb: string][] = ${JSON.stringify(
    PAINTS.map((p) => [p.id, p.en, p.es, `rgb(${p.rgb.join(" ")})`]),
    null,
    2,
  )};
// Efectos inusuales que se recrean en el visor
export const tf2Effects: [id: string, en: string, es: string][] = ${JSON.stringify(await effects(), null, 2)};
// Efectos inusuales de armas y de burlas, con sus nombres en el juego
export const tf2WeaponEffects: [id: string, en: string, es: string][] = ${JSON.stringify(
    named([
      ["hot", 701],
      ["isotope", 702],
      ["cool", 703],
      ["orb", 704],
    ]),
    null,
    2,
  )};
export const tf2TauntEffects: [id: string, en: string, es: string][] = ${JSON.stringify(
    named([
      ["fireworks", 3001],
      ["disco", 3004],
      ["fountain", 3005],
    ]),
    null,
    2,
  )};
// Sombrero, clase, nombre en inglés y en español, y materiales [índice, nombre en RED, admite pintura]
export const tf2Cosmetics: [id: string, cls: string, en: string, es: string, materials: [number, string, boolean][]][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(rows.length, "sombreros", PAINTS.map((p) => p.es).join(", "));
