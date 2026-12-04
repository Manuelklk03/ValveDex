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
const meshes = await modelMeshes(
  readResource(data),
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
  for (let t = 0; t + 2 < mesh.indices.length; t += 3)
    group.idx.push(mesh.indices[t], mesh.indices[t + 2], mesh.indices[t + 1]);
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

const { triangles, kilobytes } = await writeGlb(
  output,
  groups,
  "ValveDex cs2-vmdl-to-glb",
);
console.log(
  `${output}: ${groups.length} mallas, ${triangles} triángulos, ${kilobytes} KB` +
    (skipped.length ? ` — omitido: ${skipped.join(", ")}` : ""),
);
