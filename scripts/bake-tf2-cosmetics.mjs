// Sombreros pintables de Team Fortress 2: su modelo en public/models/tf2/cosmetics y, por cada material teñible, la textura
// sin pintar y con cinco pinturas del juego (mezcla por el canal alfa, como $blendtintbybasealpha). No reproduce brillos
// ni efectos inusuales. Genera src/data/tf2-cosmetics.ts.
// Uso: node scripts/bake-tf2-cosmetics.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

// Devuelve los materiales teñibles del modelo, ya horneados, o ninguno
async function bake(id, glb) {
  const data = readFileSync(glb);
  const json = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)));
  const painted = [];
  for (const [index, { name }] of json.materials.entries()) {
    const vmt = vpk.read(`materials/${name}.vmt`)?.toString("latin1");
    const base = vmt && vmtValue(vmt, "basetexture")?.trim();
    if (!base || !/ItemTintColor/i.test(vmt)) continue;
    const vtf = vpk.read(
      `materials/${base.replace(/\\/g, "/").replace(/\.vtf$/i, "")}.vtf`,
    );
    if (!vtf) continue;
    const texture = decodeVtf(vtf);
    const blend = vmtValue(vmt, "blendtintbybasealpha")?.trim() === "1";
    const over = Number(vmtValue(vmt, "blendtintcoloroverbase") ?? 0);
    const plain = vmtValue(vmt, "colortint_base")
      ?.trim()
      .split(/\s+/)
      .map(Number) ?? [255, 255, 255];
    for (const [suffix, tint] of [
      ["base", plain],
      ...PAINTS.map((p) => [p.id, p.rgb]),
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
        .toFile(`public/models/tf2/cosmetics/${id}-${index}-${suffix}.webp`);
    }
    painted.push([index, name]);
  }
  return painted;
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
      execFileSync(
        "node",
        ["scripts/source-mdl-to-glb.mjs", root, "tf", item.model_player, glb],
        { env: { ...process.env, GLB_TEXTURE_MAX: "512" }, stdio: "pipe" },
      );
    } catch {
      continue;
    }
    // Vienen tumbados en la pose de referencia
    execFileSync("node", ["scripts/orient-glb.mjs", glb, "x90"]);
    const materials = await bake(id, glb);
    if (!materials.length) continue;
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
writeFileSync(
  "src/data/tf2-cosmetics.ts",
  `// Generado por scripts/bake-tf2-cosmetics.mjs. © Valve
export const tf2Paints: [id: string, en: string, es: string, rgb: string][] = ${JSON.stringify(
    PAINTS.map((p) => [p.id, p.en, p.es, `rgb(${p.rgb.join(" ")})`]),
    null,
    2,
  )};
// Sombrero, clase, nombre en inglés y en español, y materiales teñibles [índice, nombre]
export const tf2Cosmetics: [id: string, cls: string, en: string, es: string, materials: [number, string][]][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(rows.length, "sombreros", PAINTS.map((p) => p.es).join(", "));
