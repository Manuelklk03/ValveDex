// Convierte un modelo de Counter-Strike 2 (Source 2: .vmdl_c) a .glb, leyéndolo de los VPK del juego.
// Solo la malla del LOD 0 y la textura de color, en la pose de referencia (sin clips ni huesos).
// Lee los formatos con @gmvjs/source2 (dependencia de desarrollo), que descomprime las mallas (meshopt) y las texturas (BC7).
// Uso: node scripts/cs2-vmdl-to-glb.mjs <modelo.vmdl_c> <salida.glb> [carpeta del juego]
//   node scripts/cs2-vmdl-to-glb.mjs weapons/models/ak47/weapon_rif_ak47.vmdl_c public/models/scenes/cs2/cs2-w-ak47.glb
// GLB_TEXTURE_MAX reduce las texturas (como en source-mdl-to-glb).
import { openMount } from "./lib/vpk.mjs";
import { writeGlb } from "./lib/glb.mjs";

const [modelPath, output, root] = process.argv.slice(2);
if (!modelPath || !output)
  throw new Error(
    "Uso: node scripts/cs2-vmdl-to-glb.mjs <modelo.vmdl_c> <salida.glb> [carpeta del juego]",
  );
const GAME =
  root ??
  "F:/SteamLibrary/steamapps/common/Counter-Strike Global Offensive/game";

// El paquete no exporta sus módulos internos: se importan por su ruta, junto al punto de entrada
const entry = import.meta.resolve("@gmvjs/source2");
const load = (name) => import(new URL(`./${name}.js`, entry).href);
const { readResource, kvObj, kvArr, kvStr } = await load("resource");
const { modelMeshes } = await load("mesh");
const { decodeVtex } = await load("texture");

const vpk = openMount(GAME, ["csgo"]);
const norm = (p) => p.toLowerCase().replace(/\\/g, "/");
const readFile = (p) => vpk.read(norm(p));
const readCompiled = (p) =>
  readFile(p.endsWith("_c") ? p : `${p}_c`) ?? readFile(p);

const data = readFile(modelPath);
if (!data) throw new Error(`${modelPath}: no está en los VPK de CS2`);
const resource = readResource(data);
const meshes = await modelMeshes(
  resource,
  modelPath,
  async (p) => readCompiled(p) ?? null,
);

// Textura de color de un material: g_tColor (o la primera capa de los materiales mezclados)
const COLOR = /^g_t(Color|Color1|Layer1Color|ColorA)$/;
function colorTexture(materialPaths) {
  for (const path of materialPaths) {
    const vmat = readCompiled(path);
    if (!vmat) continue;
    const params = kvObj(readResource(vmat).kv("DATA"))?.m_textureParams;
    for (const param of kvArr(params)) {
      const item = kvObj(param);
      if (!COLOR.test(kvStr(item?.m_name))) continue;
      const vtex = readCompiled(kvStr(item?.m_pValue));
      if (!vtex) continue;
      return decodeVtex(vtex, Number(process.env.GLB_TEXTURE_MAX) || 512);
    }
  }
  return null;
}

const groups = [];
const skipped = [];
for (const mesh of meshes) {
  const paths = [...(mesh.materialPaths ?? []), mesh.material].filter(Boolean);
  // Pegatinas, calcomanías y materiales de herramienta no forman parte del modelo visible
  if (paths.some((p) => /sticker|decal|tools\//i.test(p))) {
    skipped.push(paths[0]);
    continue;
  }
  const image = colorTexture(paths);
  const group = {
    source: mesh,
    pos: [],
    nrm: [],
    uv: Array.from(mesh.uv),
    idx: [],
  };
  // Source 2 (x, y, z) a glTF (x, z, -y), como los modelos de Source 1
  for (let v = 0; v < mesh.vertexCount; v++) {
    const [x, y, z] = mesh.pos.subarray(v * 3, v * 3 + 3);
    group.pos.push(x, z, -y);
    const [nx, ny, nz] = mesh.nor.subarray(v * 3, v * 3 + 3);
    group.nrm.push(nx, nz, -ny);
  }
  // El giro de ejes no refleja la malla y Source 2 ya da las caras hacia fuera: el orden se conserva
  for (const index of mesh.indices) group.idx.push(index);
  if (image?.rgba) {
    Object.assign(group, {
      rgba: image.rgba,
      width: image.width,
      height: image.height,
    });
    group.alphaMode = mesh.alphaTest ? "MASK" : "OPAQUE";
    group.doubleSided = Boolean(mesh.alphaTest);
    if (group.alphaMode === "OPAQUE")
      for (let a = 3; a < group.rgba.length; a += 4) group.rgba[a] = 255;
  } else {
    skipped.push(`${paths[0] ?? mesh.name} (sin textura)`);
  }
  groups.push(group);
}
if (groups.length === 0)
  throw new Error(`${modelPath}: no se encontró ninguna malla visible`);

// Animaciones (ANIM="nombre=clip:fotogramas[:loop],..."): como en source-mdl-to-glb, cada clip se hornea en N poses guardadas
// como objetivos de morfado (diferencia de posición respecto a la pose base, que es el primer fotograma del primer clip).
// El clip es una ruta de .vnmclip_c: sin barras se busca en CLIP_DIR (por defecto, los clips de fusil de los agentes).
// ATTACH_BONE="hueso" guarda en cada fotograma dónde queda ese hueso (el arma cuelga de «wpn»), en el espacio de glTF.
const clipInfo = {};
if (process.env.ANIM) {
  const { modelSkeleton, nmSkeletonBones, readNmClip } = await load("anim");
  const model = modelSkeleton(kvObj(resource.kv("DATA")));
  if (!model) throw new Error(`${modelPath}: no tiene esqueleto`);
  const skeleton = model.skeleton;
  const boneIndex = new Map(model.names.map((name, i) => [name, i]));
  const clipDir =
    process.env.CLIP_DIR ?? "animation/anims/world/rifle/_default_rifle/";
  const attachBone = process.env.ATTACH_BONE
    ? boneIndex.get(process.env.ATTACH_BONE)
    : undefined;
  if (process.env.ATTACH_BONE && attachBone === undefined)
    throw new Error(`ATTACH_BONE: ${process.env.ATTACH_BONE} no existe`);
  // glTF = (x, z, -y): C lleva una base de Source a la de glTF
  const toGltf = (v) => [v[0], v[2], -v[1]];
  // Matriz de un hueso (columnas de 4) a glTF, también en columnas
  const attachMatrix = (w) => {
    const axes = [0, 1, 2].map((c) =>
      toGltf([w[c * 4], w[c * 4 + 1], w[c * 4 + 2]]),
    );
    return [
      ...axes[0],
      0,
      ...axes[1],
      0,
      ...axes[2],
      0,
      ...toGltf([w[12], w[13], w[14]]),
      1,
    ];
  };
  const skinned = (mesh, matrices) => {
    const pos = new Array(mesh.vertexCount * 3);
    const nrm = new Array(mesh.vertexCount * 3);
    for (let v = 0; v < mesh.vertexCount; v++) {
      const p = [0, 0, 0];
      const n = [0, 0, 0];
      const x = mesh.pos[v * 3],
        y = mesh.pos[v * 3 + 1],
        z = mesh.pos[v * 3 + 2];
      const nx = mesh.nor[v * 3],
        ny = mesh.nor[v * 3 + 1],
        nz = mesh.nor[v * 3 + 2];
      for (let k = 0; k < 4; k++) {
        const w = mesh.weight[v * 4 + k];
        if (!w) continue;
        const m = matrices[mesh.bone[v * 4 + k]];
        for (let r = 0; r < 3; r++) {
          p[r] += w * (m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
          n[r] += w * (m[r] * nx + m[4 + r] * ny + m[8 + r] * nz);
        }
      }
      const g = toGltf(p);
      const gn = toGltf(n);
      const len = Math.hypot(...gn) || 1;
      for (let r = 0; r < 3; r++) {
        pos[v * 3 + r] = g[r];
        nrm[v * 3 + r] = gn[r] / len;
      }
    }
    return { pos, nrm };
  };
  // Las mallas que salieron como grupo (con su textura) llevan su malla de origen en group.source
  let start = 0;
  let baseSet = false;
  for (const spec of process.env.ANIM.split(",")) {
    const [clipName, rest] = spec.split("=");
    const [file, countPart, mode] = rest.split(":");
    const path = file.includes("/") ? file : `${clipDir}${file}`;
    const clipData = readCompiled(path);
    if (!clipData) throw new Error(`clip no encontrado: ${path}`);
    const clip = readNmClip(clipData);
    const clipBones = nmSkeletonBones(readCompiled(clip.skeleton));
    const motion = clip.motion(clipBones, boneIndex, clipName);
    const count = Number(countPart) || 1;
    const loop = mode === "loop";
    const attach = [];
    for (let k = 0; k < count; k++) {
      const time = loop
        ? (k / count) * clip.duration
        : count === 1
          ? 0
          : (k / (count - 1)) * clip.duration;
      skeleton.pose(motion, time, loop);
      const matrices = skeleton.skinV;
      if (attachBone !== undefined)
        attach.push(attachMatrix(skeleton.worldV[attachBone]));
      for (const group of groups) {
        const { pos, nrm } = skinned(group.source, matrices);
        if (!baseSet) {
          group.pos = pos;
          group.nrm = nrm;
        }
        (group.morphs ??= []).push(pos.map((v, i) => v - group.pos[i]));
      }
      baseSet = true;
    }
    clipInfo[clipName] = {
      ...(attach.length && { attach }),
      start,
      count,
      loop,
      seconds: Number(clip.duration.toFixed(2)),
    };
    start += count;
  }
}

const { triangles, kilobytes } = await writeGlb(
  output,
  groups,
  "ValveDex cs2-vmdl-to-glb",
  Object.keys(clipInfo).length ? { clips: clipInfo } : undefined,
);
console.log(
  `${output}: ${groups.length} mallas, ${triangles} triángulos, ${kilobytes} KB` +
    (skipped.length ? ` — omitido: ${skipped.join(", ")}` : ""),
);
