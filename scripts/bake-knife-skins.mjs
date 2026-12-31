// Skins de cuchillo de CS:GO y CS2: imagen de inventario de cada juego, textura para el modelo y modelo de CS:GO para
// girarlo. Solo las pinturas hechas sobre el modelo (estilos 7 y 9: Lore, Autotronic, Lavado a la piedra, Laminado
// negro…); Fade, Doppler y compañía las genera el juego por código y no salen. Los de CS2 y los modelos de inspección
// los generan sus propios scripts. Genera public/models/skins/, public/images/skins/ y src/data/cs-knives.ts. © Valve
// Uso: node scripts/bake-knife-skins.mjs "<carpeta steamapps/common>"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { openVpk } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const root = process.argv[2];
if (!root)
  throw new Error(
    'Uso: node scripts/bake-knife-skins.mjs "<carpeta steamapps/common>"',
  );
const { decodeVtex } = await import(
  new URL("./texture.js", import.meta.resolve("@gmvjs/source2")).href
);

const GO = "counter-strike-global-offensive";
const games = Object.fromEntries(
  [
    [GO, "csgo legacy/csgo/"],
    ["counter-strike-2", "Counter-Strike Global Offensive/game/csgo/"],
  ].map(([id, path]) => {
    const dir = `${root}/${path}`;
    return [id, { dir, vpk: openVpk(`${dir}pak01_dir.vpk`) }];
  }),
);
const legacy = games[GO].vpk;

// Modelo (mismo nombre que el de inspección), nombre en la web y nombre del arma en los archivos
const KNIVES = [
  ["knife_karam", "Karambit", "knife_karambit"],
  ["knife_bayonet", "Bayoneta", "bayonet"],
  ["knife_m9_bay", "Bayoneta M9", "knife_m9_bayonet"],
  ["knife_butterfly", "Cuchillo mariposa", "knife_butterfly"],
  ["knife_flip", "Cuchillo plegable", "knife_flip"],
  ["knife_gut", "Cuchillo destripador", "knife_gut"],
  ["knife_tactical", "Cuchillo de cazador", "knife_tactical"],
];

function text(game, path) {
  const { dir, vpk } = games[game];
  const b = existsSync(dir + path) ? readFileSync(dir + path) : vpk.read(path);
  return b[0] === 0xff && b[1] === 0xfe
    ? b.toString("utf16le")
    : b.toString("utf8");
}
const tokens = (game, lang) =>
  new Map(
    [
      ...text(game, `resource/csgo_${lang}.txt`).matchAll(
        /^\s*"([^"]+)"\s+"((?:[^"\\]|\\.)*)"/gm,
      ),
    ].map((m) => [m[1].toLowerCase(), m[2]]),
  );
// Los bloques de pintura no llevan llaves dentro
function paintKits(game) {
  const kits = new Map();
  for (const [, body] of text(game, "scripts/items/items_game.txt").matchAll(
    /\{([^{}]*)\}/g,
  )) {
    const values = Object.fromEntries(
      [...body.matchAll(/"([^"]+)"\s+"([^"]*)"/g)].map((m) => [
        m[1].toLowerCase(),
        m[2],
      ]),
    );
    if (values.name && /^#paintkit/i.test(values.description_tag ?? ""))
      kits.set(values.name, values);
  }
  return kits;
}

const legacyKits = paintKits(GO);
function textureOf(kit) {
  const paint = legacyKits.get(kit);
  const folder = { 7: "custom", 9: "gunsmith" }[paint?.style];
  if (!folder || !paint.pattern) return null;
  const key = `materials/models/weapons/customization/paints/${folder}/${paint.pattern.toLowerCase()}.vtf`;
  return legacy.files.has(key) ? key : null;
}

mkdirSync("public/models/skins", { recursive: true });
const materials = {};
for (const [model] of KNIVES) {
  const out = `public/models/skins/${model}.glb`;
  execFileSync(
    "node",
    [
      "scripts/source-mdl-to-glb.mjs",
      `${root}/csgo legacy`,
      "csgo",
      `models/weapons/v_${model}.mdl`,
      out,
    ],
    { env: { ...process.env, GLB_TEXTURE_MAX: "512" }, stdio: "pipe" },
  );
  // El material que se pinta es el de más triángulos
  const glb = readFileSync(out);
  const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  const count = (p) => json.accessors[p.indices].count;
  const main = json.meshes[0].primitives.reduce((a, b) =>
    count(b) > count(a) ? b : a,
  );
  materials[model] = [json.materials[main.material].name, null];
}

const skins = {};
for (const [game, { vpk }] of Object.entries(games)) {
  const english = tokens(game, "english");
  const spanish = tokens(game, "spanish");
  const kits = [...paintKits(game).values()];
  const cs2 = game === "counter-strike-2";
  mkdirSync(`public/images/skins/${game}`, { recursive: true });
  for (const [model, , weapon] of KNIVES) {
    const image = (kit) =>
      cs2
        ? `panorama/images/econ/default_generated/weapon_${weapon}_${kit}_light_png.vtex_c`
        : `resource/flash/econ/default_generated/weapon_${weapon}_${kit}_light_large.png`;
    const rows = [];
    for (const kit of kits) {
      const en = english.get(kit.description_tag.slice(1).toLowerCase());
      if (!en || !textureOf(kit.name) || !vpk.files.has(image(kit.name)))
        continue;
      let picture;
      if (cs2) {
        const d = decodeVtex(vpk.read(image(kit.name)), 1024);
        picture = sharp(Buffer.from(d.rgba), {
          raw: { width: d.width, height: d.height, channels: 4 },
        });
      } else picture = sharp(vpk.read(image(kit.name)));
      const file = `/images/skins/${game}/${model}-${kit.name}.webp`;
      const info = await sharp(await picture.trim().png().toBuffer())
        .resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(`public${file}`);
      const texture = `/models/skins/${kit.name}.webp`;
      if (!existsSync(`public${texture}`)) {
        const t = decodeVtf(legacy.read(textureOf(kit.name)));
        await sharp(Buffer.from(t.rgba), {
          raw: { width: t.width, height: t.height, channels: 4 },
        })
          .removeAlpha()
          .resize(1024, 1024, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(`public${texture}`);
      }
      const es = spanish.get(kit.description_tag.slice(1).toLowerCase()) ?? en;
      rows.push([en, es, file, info.width, info.height, texture]);
    }
    (skins[model] ??= {})[game] = rows;
    console.log(game, model, rows.map((r) => r[0]).join(", "));
  }
}

writeFileSync(
  "src/data/cs-knives.ts",
  `// Generado por scripts/bake-knife-skins.mjs: cuchillos de CS:GO y CS2 con sus skins. © Valve
import type { Skin } from "./cs-skins";

// Por cuchillo: material que se pinta (sin punto de StatTrak propio), como en csModels
// prettier-ignore
export const knifeModels: Record<string, [material: string, stattrak: null]> = ${JSON.stringify(materials)};

// prettier-ignore
export const csKnives: { model: string; name: string; skins: Record<string, Skin[]> }[] = [
${KNIVES.map(([model, name]) => "  " + JSON.stringify({ model, name, skins: skins[model] }) + ",").join("\n")}
];
`,
);
