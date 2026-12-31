// Escribe un .glb con un primitivo y un material por grupo.
// grupo = { pos, nrm, uv, idx, rgba?, width?, height?, alphaMode?, doubleSided?, clamp? }
import { writeFileSync } from "node:fs";
import sharp from "sharp";

// extras: datos propios que se guardan en el nodo (three.js los deja en userData); morphs: objetivos de morfado por grupo
// skin = { bones: [{ name, parent, pos, quat, inverseBind }], rotation, clips: [{ name, times, pos, quat }] }:
// esqueleto y animaciones de glTF; cada grupo trae entonces joints y weights (cuatro por vértice)
export async function writeGlb(output, groups, generator, extras, skin) {
  const chunks = [];
  let byteLength = 0;
  const bufferViews = [],
    accessors = [],
    images = [],
    materials = [],
    primitives = [];
  const addView = (buf, target) => {
    const pad = (4 - (buf.length % 4)) % 4;
    chunks.push(buf, Buffer.alloc(pad));
    bufferViews.push({
      buffer: 0,
      byteOffset: byteLength,
      byteLength: buf.length,
      ...(target && { target }),
    });
    byteLength += buf.length + pad;
    return bufferViews.length - 1;
  };
  // skin.compact guarda normales y pesos en un byte y los índices en dos, para los modelos que van por decenas
  const addNormals = (nrm) => {
    const bytes = new Int8Array((nrm.length / 3) * 4);
    for (let i = 0; i < nrm.length; i++)
      bytes[i + ((i / 3) | 0)] = Math.round(nrm[i] * 127);
    const view = addView(Buffer.from(bytes.buffer), 34962);
    bufferViews[view].byteStride = 4;
    accessors.push({
      bufferView: view,
      componentType: 5120,
      normalized: true,
      count: nrm.length / 3,
      type: "VEC3",
    });
    return accessors.length - 1;
  };
  const addAccessor = (array, type, componentType, target, minMax) => {
    const Typed = {
      5121: Uint8Array,
      5123: Uint16Array,
      5125: Uint32Array,
      5126: Float32Array,
    };
    const typed = new Typed[componentType](array);
    const accessor = {
      bufferView: addView(Buffer.from(typed.buffer), target),
      componentType,
      count:
        array.length / { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type],
      type,
    };
    if (minMax) {
      accessor.min = [Infinity, Infinity, Infinity];
      accessor.max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < array.length; i++) {
        accessor.min[i % 3] = Math.min(accessor.min[i % 3], array[i]);
        accessor.max[i % 3] = Math.max(accessor.max[i % 3], array[i]);
      }
    }
    accessors.push(accessor);
    return accessors.length - 1;
  };
  const addWeights = (weights) => {
    const at = addAccessor(
      weights.map((w) => Math.round(w * 255)),
      "VEC4",
      5121,
      34962,
    );
    accessors[at].normalized = true;
    return at;
  };
  const clamped = new Set();
  for (const g of groups) {
    const material = {
      ...(g.name && { name: g.name }),
      pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 },
      ...(g.alphaMode &&
        g.alphaMode !== "OPAQUE" && { alphaMode: g.alphaMode }),
      ...(g.doubleSided && { doubleSided: true }),
    };
    if (g.rgba) {
      let image = sharp(g.rgba, {
        raw: { width: g.width, height: g.height, channels: 4 },
      });
      // GLB_TEXTURE_MAX=512 reduce las texturas: los modelos de los dossiers pesan unos cientos de KB en vez de varios MB
      const max = Number(process.env.GLB_TEXTURE_MAX) || 0;
      if (max > 0)
        image = image.resize(max, max, {
          fit: "inside",
          withoutEnlargement: true,
        });
      const png = await image.png({ palette: max > 0 }).toBuffer();
      images.push({ bufferView: addView(png), mimeType: "image/png" });
      // El iris de un ojo se proyecta: fuera de su cuadro debe repetirse el borde, no la textura entera
      if (g.clamp) clamped.add(images.length - 1);
      material.pbrMetallicRoughness.baseColorTexture = {
        index: images.length - 1,
      };
      // Un material con luz propia ($selfillum) se enciende con su propia textura, teñida
      if (g.emissive) {
        material.emissiveTexture = { index: images.length - 1 };
        material.emissiveFactor = g.emissive;
      }
    } else {
      material.pbrMetallicRoughness.baseColorFactor = [0.6, 0.6, 0.6, 1];
    }
    materials.push(material);
    const targets = (g.morphs ?? []).map((morph) => ({
      POSITION: addAccessor(morph, "VEC3", 5126, 34962, true),
    }));
    primitives.push({
      ...(targets.length && { targets }),
      attributes: {
        POSITION: addAccessor(g.pos, "VEC3", 5126, 34962, true),
        NORMAL: skin?.compact
          ? addNormals(g.nrm)
          : addAccessor(g.nrm, "VEC3", 5126, 34962),
        TEXCOORD_0: addAccessor(g.uv, "VEC2", 5126, 34962),
        ...(g.joints && {
          JOINTS_0: addAccessor(g.joints, "VEC4", 5121, 34962),
          WEIGHTS_0: skin?.compact
            ? addWeights(g.weights)
            : addAccessor(g.weights, "VEC4", 5126, 34962),
        }),
      },
      indices: addAccessor(
        g.idx,
        "SCALAR",
        skin?.compact && g.pos.length / 3 < 65535 ? 5123 : 5125,
        34963,
      ),
      material: materials.length - 1,
    });
  }
  // Nodos: 0 la malla; con esqueleto, 1 la raíz que pasa de Z arriba a Y arriba y desde 2 un nodo por hueso
  const nodes = [{ mesh: 0, ...(extras && { extras }) }];
  let skins, animations;
  if (skin) {
    nodes[0].skin = 0;
    const children = (parent) =>
      skin.bones.flatMap((b, i) => (b.parent === parent ? [i + 2] : []));
    nodes.push({
      name: "root",
      rotation: skin.rotation,
      children: children(-1),
    });
    skin.bones.forEach((b, i) => {
      const kids = children(i);
      nodes.push({
        name: b.name,
        translation: b.pos,
        rotation: b.quat,
        ...(kids.length && { children: kids }),
      });
    });
    skins = [
      {
        joints: skin.bones.map((_, i) => i + 2),
        inverseBindMatrices: addAccessor(
          skin.bones.flatMap((b) => b.inverseBind),
          "MAT4",
          5126,
        ),
      },
    ];
    if (skin.clips.length)
      animations = skin.clips.map((clip) => {
        const input = addAccessor(clip.times, "SCALAR", 5126);
        accessors[input].min = [clip.times[0]];
        accessors[input].max = [clip.times.at(-1)];
        const samplers = [];
        const channels = [];
        skin.bones.forEach((_, i) => {
          for (const [path, data, type] of [
            ["translation", clip.pos[i], "VEC3"],
            ["rotation", clip.quat[i], "VEC4"],
          ]) {
            channels.push({
              sampler: samplers.length,
              target: { node: i + 2, path },
            });
            samplers.push({ input, output: addAccessor(data, type, 5126) });
          }
        });
        return { name: clip.name, samplers, channels };
      });
  }
  const gltf = {
    asset: { version: "2.0", generator },
    ...(skin?.compact && {
      extensionsUsed: ["KHR_mesh_quantization"],
      extensionsRequired: ["KHR_mesh_quantization"],
    }),
    scene: 0,
    scenes: [{ nodes: skin ? [0, 1] : [0] }],
    nodes,
    ...(skins && { skins }),
    ...(animations && { animations }),
    meshes: [
      {
        primitives,
        ...(groups[0]?.morphs && {
          weights: groups[0].morphs.map(() => 0),
        }),
      },
    ],
    materials,
    textures: images.map((_, source) => ({
      source,
      sampler: clamped.has(source) ? 1 : 0,
    })),
    samplers: [
      { magFilter: 9729, minFilter: 9987 },
      { magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 },
    ],
    images,
    accessors,
    bufferViews,
    buffers: [{ byteLength }],
  };
  const json = Buffer.from(JSON.stringify(gltf));
  const jsonChunk = Buffer.concat([
    json,
    Buffer.alloc((4 - (json.length % 4)) % 4, 0x20),
  ]);
  const bin = Buffer.concat(chunks);
  const header = Buffer.alloc(12);
  header.write("glTF", 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + bin.length, 8);
  const chunkHeader = (length, type) => {
    const b = Buffer.alloc(8);
    b.writeUInt32LE(length, 0);
    b.write(type, 4);
    return b;
  };
  writeFileSync(
    output,
    Buffer.concat([
      header,
      chunkHeader(jsonChunk.length, "JSON"),
      jsonChunk,
      chunkHeader(bin.length, "BIN\0"),
      bin,
    ]),
  );
  return {
    triangles: accessors
      .filter(
        (a) => a.type === "SCALAR" && [5123, 5125].includes(a.componentType),
      )
      .reduce((n, a) => n + a.count / 3, 0),
    kilobytes: Math.round(byteLength / 1024),
  };
}
