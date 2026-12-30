// Inspección en primera persona de Counter-Strike 2, con sus propios modelos y animaciones (Source 2).
// Genera public/models/cs2/<arma>.glb (el arma sobre el esqueleto de los brazos, con los clips «inspect» e «idle») y
// public/models/cs2/arms.glb, que sigue esos huesos. © Valve
// Uso: node scripts/bake-cs2-inspect.mjs "<carpeta game de CS2>" [arma]
import { mkdirSync, writeFileSync } from "node:fs";
import { Matrix4, Quaternion, Vector3 } from "three";
import { openVpk } from "./lib/vpk.mjs";
import { writeGlb } from "./lib/glb.mjs";

const [game, only] = process.argv.slice(2);
if (!game)
  throw new Error(
    'Uso: node scripts/bake-cs2-inspect.mjs "<carpeta game de CS2>" [arma]',
  );

const entry = import.meta.resolve("@gmvjs/source2");
const load = (name) => import(new URL(`./${name}.js`, entry).href);
const { readResource, kvObj, kvArr, kvStr, kvNum } = await load("resource");
const { modelMeshes } = await load("mesh");
const { decodeVtex } = await load("texture");
const { modelSkeleton, nmSkeletonBones, readNmClip } = await load("anim");

const vpk = openVpk(`${game}/csgo/pak01_dir.vpk`);
const files = [...vpk.files.keys()];
const compiled = (path) =>
  vpk.read(path.endsWith("_c") ? path : `${path}_c`) ?? vpk.read(path);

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
};

const COLOR = /^g_t(Color|Color1|Layer1Color|ColorA)$/;
function colorTexture(path, max) {
  const vmat = compiled(path);
  if (!vmat) return null;
  const params = kvObj(readResource(vmat).kv("DATA"))?.m_textureParams;
  for (const param of kvArr(params)) {
    const item = kvObj(param);
    if (!COLOR.test(kvStr(item?.m_name))) continue;
    const vtex = compiled(kvStr(item?.m_pValue));
    if (vtex) return decodeVtex(vtex, max);
  }
  return null;
}

// `legacy`: la malla de CS:GO que el juego conserva para las pinturas antiguas (grupo 2), con sus mismas coordenadas
async function read(path, max, legacy) {
  const resource = readResource(vpk.read(path));
  const kv = resource.kv.bind(resource);
  if (legacy)
    resource.kv = (type) => {
      const data = kv(type);
      if (type === "DATA") kvObj(data).m_nDefaultMeshGroupMask = 2;
      return data;
    };
  // Las piezas sueltas (StatTrak, etiqueta) no traen esqueleto
  const { skeleton, names } = modelSkeleton(kvObj(resource.kv("DATA"))) ?? {
    skeleton: { nodes: [], rest: [] },
    names: [],
  };
  const meshes = await modelMeshes(
    resource,
    path,
    async (p) => compiled(p) ?? null,
  );
  const groups = [];
  for (const mesh of meshes) {
    const material = mesh.material ?? "";
    // Huecos para pegatinas y materiales de herramienta: no se ven en el juego
    if (/sticker|decal|tools\//i.test(material)) continue;
    const image = colorTexture(material, max);
    const own = material
      .split("/")
      .pop()
      .replace(/\.vmat(_c)?$/, "");
    const group = {
      // De la malla antigua, la web pinta «legacy»; miras, lentes y balas quedan como «legacy_extra»
      name: !legacy
        ? own
        : /scope|lens|bullet|^weapon_/.test(own)
          ? "legacy_extra"
          : "legacy",
      pos: [],
      nrm: [],
      uv: Array.from(mesh.uv),
      idx: [],
      joints: Array.from(mesh.bone),
      weights: Array.from(mesh.weight),
    };
    // Source 2 (x, y, z) a glTF (x, z, -y)
    for (let v = 0; v < mesh.vertexCount; v++) {
      const [x, y, z] = mesh.pos.subarray(v * 3, v * 3 + 3);
      group.pos.push(x, z, -y);
      const [nx, ny, nz] = mesh.nor.subarray(v * 3, v * 3 + 3);
      group.nrm.push(nx, nz, -ny);
    }
    // El giro de ejes no refleja la malla y Source 2 ya da las caras hacia fuera: el orden se conserva
    for (const index of mesh.indices) group.idx.push(index);
    if (image?.rgba) {
      for (let a = 3; a < image.rgba.length; a += 4) image.rgba[a] = 255;
      Object.assign(group, {
        rgba: image.rgba,
        width: image.width,
        height: image.height,
      });
    }
    groups.push(group);
  }
  // El esqueleto como lo quiere el .glb: reposo local y la inversa del reposo con la malla ya girada
  const bones = names.map((name, i) => {
    const node = skeleton.nodes[i];
    const rest = skeleton.rest[i];
    const m = node.offset;
    return {
      name,
      parent: node.parent,
      pos: [...rest.t],
      quat: xyzw(rest.q),
      inverseBind: [
        m[0],
        m[1],
        m[2],
        0,
        m[8],
        m[9],
        m[10],
        0,
        -m[4],
        -m[5],
        -m[6],
        0,
        m[12],
        m[13],
        m[14],
        1,
      ],
    };
  });
  return { groups, bones, skeleton, resource };
}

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
// gmvjs guarda los giros como (w, x, y, z); glTF, como (x, y, z, w)
function xyzw([w, x, y, z]) {
  return [x, y, z, w];
}

const ROTATION = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];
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

// Un clip del juego para los huesos de los brazos; los del arma se quedan en reposo
function clip(name, path, bones) {
  const data = readNmClip(vpk.read(path));
  const motion = data.motion(
    nmSkeletonBones(compiled(data.skeleton)),
    boneIndex,
    name,
  );
  const frames = Array.from({ length: motion.frames }, (_, f) => f);
  return {
    name,
    times: frames.map((f) => f / motion.tps),
    pos: bones.map((bone, i) => {
      const keys = motion.chan.get(i)?.pos;
      return frames.flatMap((f) => keys?.[f]?.[1] ?? bone.pos);
    }),
    quat: bones.map((bone, i) => {
      const keys = motion.chan.get(i)?.rot;
      return frames.flatMap((f) => (keys ? xyzw(keys[f][1]) : bone.quat));
    }),
  };
}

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
  const old = await read(path, 512, true);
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
      clips: [clip("inspect", inspect, bones), clip("idle", idle, bones)],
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
