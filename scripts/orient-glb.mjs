// Gira un .glb para dejar el modelo de perfil (cañón a la derecha y la parte de arriba hacia +Y): añade un nodo raíz
// con la rotación, sin tocar la geometría. Los giros se aplican en orden sobre los ejes del mundo.
// «box» gira en pasos de 90 grados según las medidas del modelo (Source, que viene alineado a los ejes);
// «auto» lo calcula: el eje largo del modelo va a X, el segundo a Y y el más fino queda mirando a la cámara. No toca
// lo que no es alargado (granadas, cubos). Después se pueden añadir giros: auto,y180 (cañón al otro lado)
// Uso: node scripts/orient-glb.mjs <modelo.glb> y90,z-90 | auto[,y180]
import { readFileSync, writeFileSync } from "node:fs";

const [file, turns] = process.argv.slice(2);
if (!file || !turns)
  throw new Error(
    "Uso: node scripts/orient-glb.mjs <modelo.glb> y90,z-90 | auto",
  );

const multiply = ([ax, ay, az, aw], [bx, by, bz, bw]) => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz,
];

const glb = readFileSync(file);
const jsonLength = glb.readUInt32LE(12);
const json = JSON.parse(glb.toString("utf8", 20, 20 + jsonLength));
const scene = json.scenes[json.scene ?? 0];
const previous = json.nodes.findIndex((node) => node.name === "orient");
const mode = turns.split(",")[0];
const automatic = mode === "auto" || mode === "box";
if (previous >= 0 && !automatic) throw new Error(`${file}: ya está orientado`);

// Puntos del modelo pesados por el área de cada triángulo (la densidad de vértices no debe mandar)
function principalAxes() {
  const binary = glb.subarray(20 + jsonLength + 8);
  const read = (index) => {
    const accessor = json.accessors[index];
    const view = json.bufferViews[accessor.bufferView];
    const size =
      accessor.componentType === 5126
        ? 4
        : accessor.componentType === 5125
          ? 4
          : 2;
    const width = accessor.type === "VEC3" ? 3 : 1;
    const from = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    const get =
      accessor.componentType === 5126
        ? "readFloatLE"
        : size === 4
          ? "readUInt32LE"
          : "readUInt16LE";
    return Array.from({ length: accessor.count }, (_, i) =>
      Array.from({ length: width }, (_, k) =>
        binary[get](from + i * (view.byteStride ?? size * width) + k * size),
      ),
    );
  };
  const points = [];
  for (const mesh of json.meshes)
    for (const primitive of mesh.primitives) {
      const position = read(primitive.attributes.POSITION);
      const index = read(primitive.indices).flat();
      for (let i = 0; i + 2 < index.length; i += 3) {
        const [p, q, r] = [0, 1, 2].map((k) => position[index[i + k]]);
        const u = q.map((v, k) => v - p[k]);
        const w = r.map((v, k) => v - p[k]);
        const area = Math.hypot(
          u[1] * w[2] - u[2] * w[1],
          u[2] * w[0] - u[0] * w[2],
          u[0] * w[1] - u[1] * w[0],
        );
        points.push([p.map((v, k) => (v + q[k] + r[k]) / 3), area]);
      }
    }
  const total = points.reduce((n, [, a]) => n + a, 0);
  const centre = [0, 1, 2].map(
    (k) => points.reduce((n, [p, a]) => n + p[k] * a, 0) / total,
  );
  const matrix = [0, 1, 2].map((r) =>
    [0, 1, 2].map(
      (c) =>
        points.reduce(
          (n, [p, a]) => n + (p[r] - centre[r]) * (p[c] - centre[c]) * a,
          0,
        ) / total,
    ),
  );
  // Potencias: el eje de mayor dispersión y, quitándolo, el segundo
  const axis = (m, start) => {
    let v = start;
    for (let i = 0; i < 200; i++) {
      const next = m.map(
        (row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2],
      );
      const length = Math.hypot(...next) || 1;
      v = next.map((x) => x / length);
    }
    const value = v.reduce(
      (n, x, r) => n + x * m[r].reduce((s, y, c) => s + y * v[c], 0),
      0,
    );
    return { v, value };
  };
  const first = axis(matrix, [0.6, 0.5, 0.4]);
  const rest = matrix.map((row, r) =>
    row.map((x, c) => x - first.value * first.v[r] * first.v[c]),
  );
  const second = axis(rest, [0.3, 0.7, 0.2]);
  if (mode !== "box") return { first, second };
  // Medidas por eje: el más largo y el intermedio, sin inclinar el modelo
  const size = [0, 1, 2].map((k) => {
    const values = points.map(([p]) => p[k]);
    return Math.max(...values) - Math.min(...values);
  });
  const order = [0, 1, 2].sort((a, b) => size[b] - size[a]);
  const unit = (axis) => [0, 1, 2].map((k) => (k === axis ? 1 : 0));
  return {
    first: { v: unit(order[0]), value: size[order[0]] ** 2 },
    second: { v: unit(order[1]), value: size[order[1]] ** 2 },
  };
}

// Matriz de giro (filas = ejes del modelo que pasan a X, Y y Z) a cuaternión
function toQuat([x, y, z]) {
  const [m00, m01, m02] = x,
    [m10, m11, m12] = y,
    [m20, m21, m22] = z;
  const trace = m00 + m11 + m22;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  }
  if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    return [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  }
  if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    return [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
  return [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
}

let base = [0, 0, 0, 1];
let extra = turns.split(",");
if (automatic) {
  extra = extra.slice(1);
  const { first, second } = principalAxes();
  if (first.value / (second.value || 1e-9) < (mode === "box" ? 1.2 : 2.2)) {
    console.log(`${file}: no es alargado, se deja`);
    process.exit(0);
  }
  // El signo conserva la orientación de origen: cañón hacia +X (o +Z) y la parte de arriba hacia +Y
  const facing = (v, a, b) =>
    Math.abs(v[a]) > 0.3 ? Math.sign(v[a]) : Math.sign(v[b]) || 1;
  const x = first.v.map((n) => n * facing(first.v, 0, 2));
  const dot = x.reduce((n, v, k) => n + v * second.v[k], 0);
  let y = second.v.map((v, k) => v - dot * x[k]);
  const length = Math.hypot(...y);
  y = y.map((v) => (v / length) * facing(y, 1, 2));
  const z = [
    x[1] * y[2] - x[2] * y[1],
    x[2] * y[0] - x[0] * y[2],
    x[0] * y[1] - x[1] * y[0],
  ];
  base = toQuat([x, y, z]);
}

const rotation = extra.filter(Boolean).reduce((total, turn) => {
  const axis = "xyz".indexOf(turn[0]);
  const half = (Number(turn.slice(1)) * Math.PI) / 360;
  if (axis < 0 || !Number.isFinite(half))
    throw new Error(`Giro no válido: ${turn}`);
  const q = [0, 0, 0, Math.cos(half)];
  q[axis] = Math.sin(half);
  return multiply(q, total);
}, base);

// Un giro anterior se sustituye: el automático parte de la geometría
if (previous >= 0) json.nodes[previous].rotation = rotation;
else {
  json.nodes.push({ name: "orient", rotation, children: scene.nodes });
  scene.nodes = [json.nodes.length - 1];
}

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
