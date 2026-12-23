// Gira un .glb para dejar el modelo de perfil (cañón a la derecha y la parte de arriba hacia +Y): añade un nodo raíz
// con la rotación, sin tocar la geometría. Los giros se aplican en orden sobre los ejes del mundo.
// Uso: node scripts/orient-glb.mjs <modelo.glb> y90,z-90
import { readFileSync, writeFileSync } from "node:fs";

const [file, turns] = process.argv.slice(2);
if (!file || !turns)
  throw new Error("Uso: node scripts/orient-glb.mjs <modelo.glb> y90,z-90");

const multiply = ([ax, ay, az, aw], [bx, by, bz, bw]) => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
];

const rotation = turns.split(",").reduce(
  (total, turn) => {
    const axis = "xyz".indexOf(turn[0]);
    const half = (Number(turn.slice(1)) * Math.PI) / 360;
    if (axis < 0 || !Number.isFinite(half))
      throw new Error(`Giro no válido: ${turn}`);
    const q = [0, 0, 0, Math.cos(half)];
    q[axis] = Math.sin(half);
    return multiply(q, total);
  },
  [0, 0, 0, 1],
);

const glb = readFileSync(file);
const jsonLength = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, 20 + jsonLength));
const scene = json.scenes[json.scene ?? 0];
if (json.nodes.some((node) => node.name === "orient"))
  throw new Error(`${file}: ya está orientado`);
json.nodes.push({ name: "orient", rotation, children: scene.nodes });
scene.nodes = [json.nodes.length - 1];

// El bloque JSON de un .glb se rellena con espacios hasta múltiplo de 4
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
