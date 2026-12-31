// Inspección en primera persona de Counter-Strike 2, con sus propios modelos y animaciones (Source 2).
// Genera public/models/cs2/<arma>.glb (el arma sobre el esqueleto de los brazos, con los clips «inspect» e «idle») y
// public/models/cs2/arms.glb, que sigue esos huesos. © Valve
// Uso: node scripts/bake-cs2-inspect.mjs "<carpeta game de CS2>" [arma]
import { mkdirSync, writeFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3 } from "three";
import { openSource2, ROTATION, xyzw } from "./lib/source2.mjs";
import { writeGlb } from "./lib/glb.mjs";

const [game, only] = process.argv.slice(2);
if (!game)
  throw new Error(
    'Uso: node scripts/bake-cs2-inspect.mjs "<carpeta game de CS2>" [arma]',
  );

const entry = import.meta.resolve("@gmvjs/source2");
const { kvObj, kvArr, kvStr, kvNum } = await import(
  new URL("./resource.js", entry).href
);
const { files, read, clip } = openSource2(game);

// Arma de la web → [carpeta del modelo, carpeta de sus animaciones]
const WEAPONS = {
  ak47: ["ak47", "rifle/rifle_ak"],
  aug: ["aug", "rifle/rifle_aug"],
  awp: ["awp", "rifle/rifle_awp"],
  bizon: ["bizon", "rifle/rifle_bizon"],
  cz75a: ["cz75a", "pistol/pistol_cz75a"],
  deagle: ["deagle", "pistol/pistol_deagle"],
  elite: ["elite", "pistol/pistol_elite"],
  famas: ["famas", "rifle/rifle_famas"],
  fiveseven: ["fiveseven", "pistol/pistol_fiveseven"],
  g3sg1: ["g3sg1", "rifle/rifle_g3sg1"],
  galilar: ["galilar", "rifle/rifle_galilar"],
  glock: ["glock18", "pistol/pistol_glock18"],
  m249: ["m249", "rifle/rifle_m249"],
  m4a1: ["m4a4", "rifle/rifle_m4a4"],
  m4a1_silencer: ["m4a1_silencer", "rifle/rifle_m4a4"],
  mac10: ["mac10", "rifle/rifle_mac10"],
  mag7: ["mag7", "rifle/rifle_mag7"],
  mp7: ["mp7", "rifle/rifle_mp7"],
  mp9: ["mp9", "rifle/rifle_mp9"],
  negev: ["negev", "rifle/rifle_negev"],
  nova: ["nova", "rifle/rifle_nova"],
  p250: ["p250", "pistol/pistol_p250"],
  p90: ["p90", "rifle/rifle_p90"],
  revolver: ["revolver", "pistol/pistol_revolver"],
  sawedoff: ["sawedoff", "rifle/rifle_sawedoff"],
  scar20: ["scar20", "rifle/rifle_scar20"],
  sg556: ["sg556", "rifle/rifle_sg556"],
  ssg08: ["ssg08", "rifle/rifle_ssg08"],
  tec9: ["tec9", "pistol/pistol_tec9"],
  ump45: ["ump45", "rifle/rifle_ump45"],
  usp_silencer: ["usp_silencer", "pistol/pistol_hkp2000"],
  xm1014: ["xm1014", "rifle/rifle_xm1014"],
  // Cuchillos con skins, con los mismos nombres que sus modelos de inspección de CS:GO
  knife_default_t: ["knife/knife_default_t", "knife/knife_default_t"],
  knife_karam: ["knife/knife_karambit", "knife/knife_karambit"],
  knife_bayonet: ["knife/knife_bayonet", "knife/knife_bayonet"],
  knife_m9_bay: ["knife/knife_m9", "knife/knife_m9"],
  knife_butterfly: ["knife/knife_butterfly", "knife/knife_butterfly"],
  knife_flip: ["knife/knife_flip", "knife/knife_flip"],
  knife_gut: ["knife/knife_gut", "knife/knife_gut"],
  knife_tactical: ["knife/knife_tactical", "knife/knife_tactical"],
};

// Dónde pone el juego el StatTrak, la etiqueta y el llavero: anclajes del modelo, colgados de uno de sus huesos.
// Salen en las coordenadas del .glb y en columnas, como las lee Three.js; `*_legacy` son los de la malla antigua
function mounts({ resource, bones, skeleton }) {
  const world = [];
  bones.forEach((bone, i) => {
    const local = new Matrix4().compose(
      new Vector3(...skeleton.rest[i].t),
      new Quaternion(...xyzw(skeleton.rest[i].q)),
      new Vector3(1, 1, 1),
    );
    world[i] =
      bone.parent < 0 ? local : world[bone.parent].clone().multiply(local);
  });
  const toGltf = new Matrix4().set(
    1,
    0,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    -1,
    0,
    0,
    0,
    0,
    0,
    1,
  );
  const list = (v) => [v[0], v[1], v[2], v[3]].map(Number);
  const out = {};
  for (const item of kvArr(kvObj(resource.kv("CTRL"))?.embedded_meshes)) {
    const mesh = kvObj(item);
    const data = kvObj(
      resource.kvAt(kvNum(mesh.m_nDataBlock ?? mesh.data_block, -1)),
    );
    for (const attachment of kvArr(data?.m_attachments)) {
      const own = kvObj(kvObj(attachment).value ?? attachment);
      const name = kvStr(kvObj(attachment).key ?? own.m_name);
      if (!/^(stattrak|nametag|keychain)(_legacy)?$/.test(name)) continue;
      const bone = bones.findIndex(
        (b) => b.name === kvStr(kvArr(own.m_influenceNames)[0]),
      );
      const offset = list(kvArr(own.m_vInfluenceOffsets)[0]);
      const turn = list(kvArr(own.m_vInfluenceRotations)[0]);
      const matrix = toGltf
        .clone()
        .multiply(bone < 0 ? new Matrix4() : world[bone])
        .multiply(
          new Matrix4().compose(
            new Vector3(...offset.slice(0, 3)),
            new Quaternion(...turn),
            new Vector3(1, 1, 1),
          ),
        )
        .multiply(toGltf.clone().invert());
      out[name] = matrix.elements.map((n) => Math.round(n * 1000) / 1000 || 0);
    }
  }
  return out;
}

const points = {};

mkdirSync("public/models/cs2", { recursive: true });
const arms = await read("weapons/models/shared/arms/weapon_arms.vmdl_c", 512);
const out = await writeGlb(
  "public/models/cs2/arms.glb",
  arms.groups,
  "ValveDex bake-cs2-inspect",
  undefined,
  { rotation: ROTATION, bones: arms.bones, clips: [] },
);
console.log("brazos", out.kilobytes, "KB");

const boneIndex = new Map(arms.bones.map((b, i) => [b.name, i]));
const hand = boneIndex.get("wpn");

for (const [weapon, [model, anims]] of Object.entries(WEAPONS)) {
  if (only && weapon !== only) continue;
  const path = files.find(
    (f) =>
      f.startsWith(`weapons/models/${model}/weapon_`) &&
      f.endsWith(".vmdl_c") &&
      !/_mag\.|_ag2/.test(f),
  );
  const folder = `animation/anims/viewmodel/${anims}/`;
  const find = (pattern) =>
    files.find(
      (f) => f.startsWith(folder) && pattern.test(f.slice(folder.length)),
    );
  const inspect = find(/^lookat01_(?!draw|transfix)[^/]*\.vnmclip_c$/);
  const idle = find(/^idle[^/]*\.vnmclip_c$/);
  if (!path || !inspect || !idle) {
    console.log("falta", weapon, { path, inspect, idle });
    continue;
  }
  const gun = await read(path, 1024);
  points[weapon] = mounts(gun);
  const old = await read(path, 512, 2);
  gun.groups.push(...old.groups);
  // Como en el juego, el hueso raíz del arma se funde con «wpn»: va sin desplazamiento propio (su inversa de reposo
  // ya lo descuenta de la malla)
  const base = arms.bones.length;
  const bones = [
    ...arms.bones,
    ...gun.bones.map((b) =>
      b.parent < 0
        ? { ...b, parent: hand, pos: [0, 0, 0], quat: [0, 0, 0, 1] }
        : { ...b, parent: b.parent + base },
    ),
  ];
  for (const group of gun.groups)
    group.joints = group.joints.map((j) => j + base);
  const result = await writeGlb(
    `public/models/cs2/${weapon}.glb`,
    gun.groups,
    "ValveDex bake-cs2-inspect",
    undefined,
    {
      rotation: ROTATION,
      bones,
      clips: [
        clip("inspect", inspect, bones, boneIndex),
        clip("idle", idle, bones, boneIndex),
      ],
    },
  );
  console.log(
    weapon,
    result.kilobytes,
    "KB",
    gun.groups.map((g) => g.name).join(),
  );
}

if (!only) {
  writeFileSync(
    "src/data/cs2-mounts.ts",
    `// Generado por scripts/bake-cs2-inspect.mjs: matriz (en columnas) del StatTrak, la etiqueta y el llavero en cada arma
// de Counter-Strike 2; los «_legacy» son los de la malla antigua, la que llevan las skins. © Valve
export const cs2Mounts: Record<string, Record<string, number[]>> = ${JSON.stringify(points)};
`,
  );
  // Las dos piezas que se cuelgan del arma, quietas
  for (const part of ["stattrak", "nametag"]) {
    const piece = await read(
      `weapons/models/shared/${part}/${part}_module.vmdl_c`,
      512,
    );
    for (const group of piece.groups) {
      delete group.joints;
      delete group.weights;
    }
    const lo = [1e9, 1e9, 1e9];
    const hi = [-1e9, -1e9, -1e9];
    for (const group of piece.groups)
      group.pos.forEach((value, i) => {
        lo[i % 3] = Math.min(lo[i % 3], value);
        hi[i % 3] = Math.max(hi[i % 3], value);
      });
    await writeGlb(
      `public/models/cs2/${part}.glb`,
      piece.groups,
      "ValveDex bake-cs2-inspect",
    );
    console.log(
      part,
      piece.groups.map((g) => g.name).join(),
      lo.map((n) => n.toFixed(2)).join(),
      hi.map((n) => n.toFixed(2)).join(),
    );
  }
}
