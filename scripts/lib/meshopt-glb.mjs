// Comprime con meshopt los objetivos de morfado de un .glb (las poses de cada animación: ~65 % del peso de un modelo de escena).
// Cada objetivo se guarda con el filtro exponencial (pérdida de precisión de ~0,02 %) y el codificador de vértices de meshopt.
// El motor lo lee sin cambios: `useGLTF` de drei ya trae el descodificador meshopt.
import { MeshoptEncoder } from "meshoptimizer";

const EXT = "EXT_meshopt_compression";

export async function compressGlb(input, bits = 12) {
  await MeshoptEncoder.ready;
  if (input.readUInt32LE(0) !== 0x46546c67) throw new Error("No es un .glb");
  const jsonLength = input.readUInt32LE(12);
  const json = JSON.parse(input.toString("utf8", 20, 20 + jsonLength));
  const bin = input.subarray(20 + jsonLength + 8);
  // Ya comprimido: se devuelve tal cual
  if (json.extensionsUsed?.includes(EXT)) return input;

  // Las vistas de los objetivos de morfado (cada uno tiene la suya)
  const morphViews = new Set();
  for (const mesh of json.meshes)
    for (const primitive of mesh.primitives)
      for (const target of primitive.targets ?? [])
        morphViews.add(json.accessors[target.POSITION].bufferView);
  if (morphViews.size === 0) return input;

  const parts = [];
  let offset = 0;
  const push = (buffer) => {
    const at = offset;
    parts.push(buffer);
    const pad = (4 - (buffer.length % 4)) % 4;
    if (pad) parts.push(Buffer.alloc(pad));
    offset += buffer.length + pad;
    return at;
  };
  // Las vistas comprimidas llevan sus datos en el buffer 0 y declaran su tamaño sin comprimir en un buffer de reserva (1)
  let fallback = 0;
  json.bufferViews.forEach((view, i) => {
    const from = view.byteOffset ?? 0;
    const raw = bin.subarray(from, from + view.byteLength);
    if (!morphViews.has(i)) {
      view.byteOffset = push(raw);
      return;
    }
    const count = view.byteLength / 12;
    const floats = new Float32Array(
      raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength),
    );
    const filtered = MeshoptEncoder.encodeFilterExp(floats, count, 12, bits);
    // Versión 0 del formato: el descodificador que trae drei (three-stdlib) no entiende la 1
    const packed = Buffer.from(
      MeshoptEncoder.encodeVertexBufferLevel(filtered, count, 12, 2, 0),
    );
    view.extensions = {
      [EXT]: {
        buffer: 0,
        byteOffset: push(packed),
        byteLength: packed.length,
        byteStride: 12,
        mode: "ATTRIBUTES",
        filter: "EXPONENTIAL",
        count,
      },
    };
    view.buffer = 1;
    view.byteOffset = fallback;
    fallback += view.byteLength;
  });
  const body = Buffer.concat(parts);
  json.buffers = [
    { byteLength: body.length },
    { byteLength: fallback, extensions: { [EXT]: { fallback: true } } },
  ];
  json.extensionsUsed = [...(json.extensionsUsed ?? []), EXT];
  json.extensionsRequired = [...(json.extensionsRequired ?? []), EXT];

  const jsonBuffer = Buffer.from(JSON.stringify(json));
  const jsonChunk = Buffer.concat([
    jsonBuffer,
    Buffer.alloc((4 - (jsonBuffer.length % 4)) % 4, 0x20),
  ]);
  const header = Buffer.alloc(12);
  header.write("glTF", 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(12 + 8 + jsonChunk.length + 8 + body.length, 8);
  const chunkHeader = (length, type) => {
    const b = Buffer.alloc(8);
    b.writeUInt32LE(length, 0);
    b.write(type, 4);
    return b;
  };
  return Buffer.concat([
    header,
    chunkHeader(jsonChunk.length, "JSON"),
    jsonChunk,
    chunkHeader(body.length, "BIN\0"),
    body,
  ]);
}
