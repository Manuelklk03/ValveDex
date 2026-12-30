// Lectura de modelos y animaciones de Source 2 (Counter-Strike 2) con @gmvjs/source2 (dependencia de desarrollo). © Valve
import { openVpk } from "./vpk.mjs";

const entry = import.meta.resolve("@gmvjs/source2");
const load = (name) => import(new URL(`./${name}.js`, entry).href);
const { readResource, kvObj, kvArr, kvStr } = await load("resource");
const { modelMeshes } = await load("mesh");
const { decodeVtex } = await load("texture");
const { modelSkeleton, nmSkeletonBones, readNmClip } = await load("anim");

export const ROTATION = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];

// gmvjs guarda los giros como (w, x, y, z); glTF, como (x, y, z, w)
export function xyzw([w, x, y, z]) {
  return [x, y, z, w];
}

export function openSource2(game) {
  const vpk = openVpk(`${game}/csgo/pak01_dir.vpk`);
  const files = [...vpk.files.keys()];
  const compiled = (path) =>
    vpk.read(path.endsWith("_c") ? path : `${path}_c`) ?? vpk.read(path);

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
  // `mask`: máscara del grupo de mallas (2 = la antigua de las armas; 32 = primera persona sin guantes de un agente)
  async function read(path, max, mask) {
    const resource = readResource(vpk.read(path));
    const kv = resource.kv.bind(resource);
    if (mask)
      resource.kv = (type) => {
        const data = kv(type);
        if (type === "DATA") kvObj(data).m_nDefaultMeshGroupMask = mask;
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
        name:
          mask !== 2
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

  // Un clip del juego para los huesos de los brazos; los del arma se quedan en reposo
  function clip(name, path, bones, boneIndex) {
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

  return { vpk, files, compiled, read, clip };
}
