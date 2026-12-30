// Pinturas de los guantes de CS:GO: compone la textura de cada una como lo define su material (zonas de la máscara,
// ocho colores, patrón y oclusión) y copia su icono de inventario. Es una aproximación: no usa el sombreador del juego
// (sin suciedad ni detalle). Genera src/data/cs-glove-paints.ts.
// Uso: node scripts/bake-glove-paints.mjs <steamapps/common>
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openVpk } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const root = process.argv[2];
if (!root)
  throw new Error("Uso: node scripts/bake-glove-paints.mjs <steamapps/common>");
const dir = `${root}/csgo legacy/csgo/`;
const vpk = openVpk(dir + "pak01_dir.vpk");
const SIZE = 768;

const text = (path) => {
  const data = existsSync(dir + path)
    ? readFileSync(dir + path)
    : vpk.read(path);
  return data.toString(
    data[0] === 0xff && data[1] === 0xfe ? "utf16le" : "utf8",
  );
};
const tokens = (lang) =>
  new Map(
    [
      ...text(`resource/csgo_${lang}.txt`).matchAll(
        /^\s*"([^"]+)"\s+"((?:[^"\\]|\\.)*)"/gm,
      ),
    ].map((m) => [m[1].toLowerCase(), m[2]]),
  );
const [english, spanish] = [tokens("english"), tokens("spanish")];

// Icono del inventario: <guante>_<pintura>_light_large.png dice además de qué guante es
const MODELS = {
  studded_bloodhound_gloves: "glove-bloodhound",
  sporty_gloves: "glove-sporty",
  slick_gloves: "glove-slick",
  leather_handwraps: "glove-handwrap",
  motorcycle_gloves: "glove-motorcycle",
  specialist_gloves: "glove-specialist",
  studded_hydra_gloves: "glove-hydra",
  studded_brokenfang_gloves: "glove-brokenfang",
};
const icons = [...vpk.files.keys()].filter((k) =>
  /econ\/default_generated\/.*(gloves|handwraps)_.*_light_large\.png$/.test(k),
);

const textures = new Map();
async function texture(path) {
  const key = `materials/${path.replace(/\\/g, "/").toLowerCase()}.vtf`;
  if (!textures.has(key)) {
    const data = vpk.read(key);
    // Algunas pinturas citan un patrón que el juego ya no trae: esa zona se queda con su color
    if (!data) return textures.set(key, null).get(key);
    const t = decodeVtf(data);
    const raw = { raw: { width: t.width, height: t.height, channels: 4 } };
    textures.set(
      key,
      await sharp(Buffer.from(t.rgba), raw)
        .resize(SIZE, SIZE, { fit: "fill", kernel: "nearest" })
        .raw()
        .toBuffer(),
    );
  }
  return textures.get(key);
}

mkdirSync("public/models/inspect/paints", { recursive: true });
mkdirSync("public/images/gloves/paints", { recursive: true });
const rows = [];
const items = text("scripts/items/items_game.txt");
for (const icon of icons) {
  const type = Object.keys(MODELS).find((t) => icon.includes(`/${t}_`));
  if (!type) continue;
  const name = icon.slice(
    icon.indexOf(`/${type}_`) + type.length + 2,
    -"_light_large.png".length,
  );
  // El bloque de la pintura puede llevar otros dentro: se lee hasta el de la siguiente. Las de Broken Fang se llaman
  // distinto en el icono y en la definición
  const found = [name, name.replace("operation_10", "operation10")]
    .map((id) =>
      items.match(new RegExp(`"name"\\s+"${id}"([\\s\\S]{0,900})`, "i")),
    )
    .find(Boolean);
  const block = found?.[1].split(/"name"\s+"/)[0];
  const vmt = block?.match(/"vmt_path"\s+"([^"]+)"/i)?.[1].toLowerCase();
  const tag = block
    ?.match(/"description_tag"\s+"#([^"]+)"/i)?.[1]
    .toLowerCase();
  if (!tag || !vmt || !vpk.files.has(vmt)) {
    console.log("sin definición", name);
    continue;
  }
  const material = vpk.read(vmt).toString();
  const get = (key) =>
    material
      .match(
        new RegExp(
          `^\\s*"?\\$${key}"?\\s+"?([^"\\r\\n]+?)"?\\s*(//.*)?$`,
          "im",
        ),
      )?.[1]
      .trim();
  const numbers = (key) =>
    get(key)
      ?.match(/-?[\d.]+/g)
      ?.map(Number);
  const palette = [1, 2, 3, 4, 5, 6, 7, 8].map(
    (n) => numbers(`palettecolor${n}`) ?? [128, 128, 128],
  );
  const [mask, ao] = [
    await texture(get("materialmask")),
    await texture(get("ao")),
  ];
  const patternPath = get("pattern");
  const pattern = patternPath && (await texture(patternPath));
  const replace = Number(get("patternreplaceindex") ?? 0);
  const indices = numbers("patterncolorindices") ?? [1, 1, 1, 1];
  const scale = Number(get("patternscale") ?? 1) || 1;
  const turn = (Number(get("pattern_rotate_start") ?? 0) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const out = Buffer.alloc(SIZE * SIZE * 3);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const zone = Math.max(
      0,
      Math.min(7, Math.round((mask[i * 4 + 3] - 18) / 30)),
    );
    let color = palette[zone];
    if (pattern && zone + 1 === replace) {
      const u = ((i % SIZE) / SIZE - 0.5) * scale;
      const v = (Math.floor(i / SIZE) / SIZE - 0.5) * scale;
      const x = Math.floor(((((u * cos - v * sin) % 1) + 1) % 1) * SIZE);
      const y = Math.floor(((((u * sin + v * cos) % 1) + 1) % 1) * SIZE);
      const p = (y * SIZE + x) * 4;
      const pick = (n) =>
        palette[Math.max(0, Math.min(7, (indices[n] ?? 1) - 1))];
      color = pick(0);
      for (let c = 0; c < 3; c++) {
        const next = pick(c + 1);
        const t = pattern[p + c] / 255;
        color = color.map((value, k) => value + (next[k] - value) * t);
      }
    }
    const shade = ao[i * 4 + 1] / 255;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = color[c] * shade;
  }
  await sharp(out, { raw: { width: SIZE, height: SIZE, channels: 3 } })
    .webp({ quality: 78 })
    .toFile(`public/models/inspect/paints/${name}.webp`);
  await sharp(vpk.read(icon))
    .resize(200)
    .webp({ quality: 85 })
    .toFile(`public/images/gloves/paints/${name}.webp`);
  rows.push([
    name,
    MODELS[type],
    english.get(tag) ?? name,
    spanish.get(tag) ?? english.get(tag) ?? name,
  ]);
}
rows.sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]));
writeFileSync(
  "src/data/cs-glove-paints.ts",
  `// Generado por scripts/bake-glove-paints.mjs con los datos de CS:GO. © Valve
// Pintura, modelo de guante que la lleva y nombre en inglés y en español
export const csGlovePaints: [paint: string, glove: string, en: string, es: string][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(
  rows.length,
  "pinturas",
  Object.entries(Object.groupBy(rows, (r) => r[1]))
    .map(([k, v]) => `${k}:${v.length}`)
    .join(" "),
);
