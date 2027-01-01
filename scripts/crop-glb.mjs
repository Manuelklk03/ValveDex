// Se queda con la mitad de un .glb estático que cae a un lado del plano x = 0. El Gunslinger viene con los dos brazos
// del Engineer en el mismo modelo y solo interesa el mecánico. Decide por el centro de cada triángulo, así que solo vale
// para piezas separadas por ese plano: no corta geometría que lo cruce.
// Uso: node scripts/crop-glb.mjs <modelo.glb> x- | x+
import { readFileSync, writeFileSync } from "node:fs";

const [file, side] = process.argv.slice(2);
if (!file || !/^x[+-]$/.test(side ?? ""))
  throw new Error("Uso: node scripts/crop-glb.mjs <modelo.glb> x- | x+");
const sign = side === "x-" ? -1 : 1;

const glb = readFileSync(file);
const jsonLength = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, 20 + jsonLength));
const binary = glb.subarray(20 + jsonLength + 8);

// Bytes de un accessor, respetando el paso del bufferView
function field(index, size) {
  const accessor = json.accessors[index];
  const view = json.bufferViews[accessor.bufferView];
  const from = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const stride = view.byteStride ?? size;
  return { accessor, at: (i) => from + i * stride };
}

for (const mesh of json.meshes) {
  mesh.primitives = mesh.primitives.filter((primitive) => {
    const position = field(primitive.attributes.POSITION, 12);
    const wide = json.accessors[primitive.indices].componentType === 5125;
    const size = wide ? 4 : 2;
    const index = field(primitive.indices, size);
    const read = wide ? "readUInt32LE" : "readUInt16LE";
    const write = wide ? "writeUInt32LE" : "writeUInt16LE";
    const kept = [];
    for (let i = 0; i + 2 < index.accessor.count; i += 3) {
      const corners = [0, 1, 2].map((k) => binary[read](index.at(i + k)));
      const x = corners.reduce(
        (sum, v) => sum + binary.readFloatLE(position.at(v)),
        0,
      );
      if (x * sign > 0) kept.push(...corners);
    }
    if (!kept.length) return false;
    kept.forEach((v, i) => binary[write](v, index.at(i)));
    index.accessor.count = kept.length;

    // Los vértices que ya no usa ningún triángulo se recogen en uno usado: si no, el encuadre los seguiría contando
    const used = new Set(kept);
    const home = position.at(kept[0]);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let v = 0; v < position.accessor.count; v++) {
      if (!used.has(v)) binary.copy(binary, position.at(v), home, home + 12);
      for (let k = 0; k < 3; k++) {
        const value = binary.readFloatLE(position.at(v) + k * 4);
        min[k] = Math.min(min[k], value);
        max[k] = Math.max(max[k], value);
      }
    }
    Object.assign(position.accessor, { min, max });
    return true;
  });
}

const text = Buffer.from(JSON.stringify(json));
const chunk = Buffer.concat([
  text,
  Buffer.alloc((4 - (text.length % 4)) % 4, 0x20),
]);
const rest = glb.subarray(20 + jsonLength);
const header = Buffer.from(glb.subarray(0, 20));
header.writeUInt32LE(20 + chunk.length + rest.length, 8);
header.writeUInt32LE(chunk.length, 12);
writeFileSync(file, Buffer.concat([header, chunk, rest]));
