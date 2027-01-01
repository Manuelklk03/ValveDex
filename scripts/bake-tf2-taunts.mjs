// Burlas con nombre de las nueve clases de Team Fortress 2, en los dos equipos: public/models/taunts/<clase>.glb, con las texturas BLU aparte.
// Genera src/data/tf2-taunts.ts. Uso: node scripts/bake-tf2-taunts.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { createAnimator } from "./lib/mdl-anim.mjs";
import { openMount } from "./lib/vpk.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const common = process.argv[2];
if (!common)
  throw new Error('Uso: node scripts/bake-tf2-taunts.mjs "<steamapps/common>"');
const game = `${common}/Team Fortress 2`;
const vpk = openMount(game, ["tf"]);
const lang = (name) => {
  const text = readFileSync(`${game}/tf/resource/tf_${name}.txt`, "utf16le");
  return new Map(
    [...text.matchAll(/"([^"\r\n]+)"[ \t]+"([^"\r\n]*)"/g)].map((m) => [
      m[1].toLowerCase(),
      m[2].replace(/^(Taunt|Burla): /, ""),
    ]),
  );
};
const [english, spanish] = [lang("english"), lang("spanish")];

// [id, secuencia del modelo, clave del nombre]
const TAUNTS = [
  ["laugh", "taunt_laugh", "tf_tauntenabler_laugh"],
  ["conga", "taunt_conga", "tf_tauntallclassconga"],
  ["kazotsky", "taunt_russian", "tf_tauntallclassrussiandance"],
  ["mannrobics", "taunt_aerobic_a", "tf_tauntallclassaerobic"],
  ["square", "taunt_dosido_dance", "tf_tauntallclasssquaredance"],
  ["highfive", "taunt_highfivesuccess", "tf_tauntenabler_highfive"],
  ["flip", "taunt_flip_success_initiator", "tf_tauntallclassflip"],
  ["rps", "taunt_rps_rock", "tf_tauntallclassrps"],
  ["skullcracker", "taunt_headbutt_success", "tf_tauntallclassskullcracker"],
];
const CLASSES = [
  ["scout", "Scout"],
  ["soldier", "Soldier"],
  ["pyro", "Pyro"],
  ["demo", "Demoman"],
  ["heavy", "Heavy"],
  ["engineer", "Engineer"],
  ["medic", "Medic"],
  ["sniper", "Sniper"],
  ["spy", "Spy"],
];

// Materiales y textura de cada uno en un .glb
function readGlb(path) {
  const data = readFileSync(path);
  const length = data.readUInt32LE(12);
  const json = JSON.parse(data.subarray(20, 20 + length));
  const start = 28 + length;
  return {
    materials: json.materials,
    image(material) {
      const texture = material.pbrMetallicRoughness.baseColorTexture?.index;
      if (texture === undefined) return;
      const view =
        json.bufferViews[json.images[json.textures[texture].source].bufferView];
      return data.subarray(
        start + view.byteOffset,
        start + view.byteOffset + view.byteLength,
      );
    },
  };
}

mkdirSync("public/models/taunts", { recursive: true });
for (const file of readdirSync("public/models/taunts"))
  unlinkSync(`public/models/taunts/${file}`);
const rows = [];
for (const [cls, label] of CLASSES) {
  const model = `models/player/${cls}.mdl`;
  const names = createAnimator(vpk, model, [`${game}/tf`]).names();
  // La versión «layer_» es la completa cuando existe
  const clips = TAUNTS.flatMap(([id, sequence]) => {
    const found = [`layer_${sequence}`, sequence]
      .map((wanted) => names.find((n) => n.toLowerCase() === wanted))
      .find(Boolean);
    return found ? [[id, found]] : [];
  });
  const convert = (out, family, skin) =>
    execFileSync(
      "node",
      ["scripts/source-mdl-to-glb.mjs", game, "tf", model, out, "", family],
      {
        env: {
          ...process.env,
          SKIN: skin,
          SKIN_STEP: "2",
          GLB_TEXTURE_MAX: "256",
        },
        stdio: "pipe",
      },
    );
  const red = `public/models/taunts/${cls}.glb`;
  convert(red, "0", clips.map((c) => c.join("=")).join(","));
  // De BLU solo hacen falta sus texturas: el modelo y las animaciones son los mismos
  const blueGlb = join(tmpdir(), `${cls}-blu.glb`);
  convert(blueGlb, "1", "bind");
  const [plain, blue] = [readGlb(red), readGlb(blueGlb)];
  if (plain.materials.length !== blue.materials.length)
    throw new Error(`${cls}: RED y BLU no tienen los mismos materiales`);
  const painted = [];
  for (const [index, material] of blue.materials.entries()) {
    const image = blue.image(material);
    if (!image || image.equals(plain.image(plain.materials[index]))) continue;
    await sharp(image)
      .webp({ quality: 85 })
      .toFile(`public/models/taunts/${cls}-blu-${index}.webp`);
    painted.push([index, plain.materials[index].name]);
  }
  rows.push([cls, label, clips.map(([id]) => id), painted]);
  console.log(cls, clips.length);
}
writeFileSync(
  "src/data/tf2-taunts.ts",
  `// Generado por scripts/bake-tf2-taunts.mjs. © Valve
export const tf2TauntNames: Record<string, [en: string, es: string]> = ${JSON.stringify(
    Object.fromEntries(
      TAUNTS.map(([id, , key]) => [id, [english.get(key), spanish.get(key)]]),
    ),
    null,
    2,
  )};
// Clase (nombre del modelo), rótulo, burlas que tiene y materiales que cambian en BLU [índice, nombre]
export const tf2Taunts: [cls: string, label: string, taunts: string[], blue: [number, string][]][] = ${JSON.stringify(rows, null, 2)};
`,
);
