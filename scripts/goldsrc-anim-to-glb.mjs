// Convierte un modelo GoldSrc (.mdl v10) con animaciones a .glb: cada clip se hornea en N poses guardadas como objetivos de
// morfado, igual que scripts/source-mdl-to-glb.mjs, para que el motor de escenas lo reproduzca sin cambios.
// Uso: node scripts/goldsrc-anim-to-glb.mjs <modelo.mdl> <salida.glb> [cuerpos] [piel]
// Variables de entorno:
//   ANIM="clip=secuencia@mezcla:fotogramas[:loop],..."  mezcla: 0 a 1 entre las dos poses de una secuencia con dos mezclas
//        (por ejemplo la inclinación de apuntar arriba o abajo); con «loop» no se repite el último fotograma.
//   ATTACH="hueso|ruta de p_arma.mdl"  guarda en cada fotograma dónde queda el arma en ese hueso (la mano), como hace el motor
//        de GoldSrc al fusionar los huesos del arma con los del jugador.
//   TEAM="red|blu|#rrggbb"  color de equipo: las texturas «remapN_…» sustituyen sus rangos de paleta por ese color.
import { readFileSync, existsSync } from "node:fs";
import { writeGlb } from "./lib/glb.mjs";

const [input, output, bodiesArg, skinArg] = process.argv.slice(2);
if (!input || !output)
  throw new Error(
    "Uso: node scripts/goldsrc-anim-to-glb.mjs <modelo.mdl> <salida.glb>",
  );
const bodies = bodiesArg ? bodiesArg.split(",").map(Number) : [];
const skin = Number(skinArg ?? 0);

const i32 = (b, o) => b.readInt32LE(o);
const f32 = (b, o) => b.readFloatLE(o);
const cstr = (b, o, n) => b.toString("latin1", o, o + n).split("\0")[0];

function open(file) {
  const mdl = readFileSync(file);
  if (mdl.toString("latin1", 0, 4) !== "IDST" || i32(mdl, 4) !== 10)
    throw new Error(`${file}: no es un modelo GoldSrc v10`);
  const bones = [];
  for (let b = 0; b < i32(mdl, 140); b++) {
    const o = i32(mdl, 144) + b * 112;
    bones.push({
      name: cstr(mdl, o, 32),
      parent: i32(mdl, o + 32),
      value: [0, 1, 2, 3, 4, 5].map((j) => f32(mdl, o + 64 + j * 4)),
      scale: [0, 1, 2, 3, 4, 5].map((j) => f32(mdl, o + 88 + j * 4)),
    });
  }
  const seqs = Array.from({ length: i32(mdl, 164) }, (_, s) => {
    const o = i32(mdl, 168) + s * 176;
    return {
      name: cstr(mdl, o, 32),
      fps: f32(mdl, o + 32),
      frames: i32(mdl, o + 56),
      blends: i32(mdl, o + 120),
      animIndex: i32(mdl, o + 124),
      group: i32(mdl, o + 156),
    };
  });
  const files = { 0: mdl };
  // Las secuencias de los grupos 1, 2… viven en <nombre>01.mdl, <nombre>02.mdl…
  const animFile = (group) =>
    (files[group] ??= readFileSync(
      file.replace(/\.mdl$/i, `${String(group).padStart(2, "0")}.mdl`),
    ));
  return { mdl, bones, seqs, animFile };
}

// Un valor de un canal de un hueso en un fotograma: los canales vienen comprimidos por tramos {válidos, total}
function channel(file, base, j, frame) {
  const offset = file.readUInt16LE(base + j * 2);
  if (offset === 0) return 0;
  let p = base + offset;
  let k = frame;
  while (file[p + 1] > 0 && file[p + 1] <= k) {
    k -= file[p + 1];
    p += (file[p] + 1) * 2;
  }
  const valid = file[p];
  return file.readInt16LE(p + 2 * (valid > k ? k + 1 : valid));
}

// Pose de todos los huesos: posición y cuaternión (de los ángulos de Euler del formato) de una mezcla de una secuencia
function poseOf(model, seq, blend, frame) {
  const file = model.animFile(seq.group);
  return model.bones.map((bone, b) => {
    const base = seq.animIndex + (blend * model.bones.length + b) * 12;
    const v = bone.value.map(
      (value, j) => value + channel(file, base, j, frame) * bone.scale[j],
    );
    const [sr, cr, sp, cp, sy, cy] = [
      Math.sin(v[3] / 2),
      Math.cos(v[3] / 2),
      Math.sin(v[4] / 2),
      Math.cos(v[4] / 2),
      Math.sin(v[5] / 2),
      Math.cos(v[5] / 2),
    ];
    return {
      pos: v.slice(0, 3),
      quat: [
        sr * cp * cy - cr * sp * sy,
        cr * sp * cy + sr * cp * sy,
        cr * cp * sy - sr * sp * cy,
        cr * cp * cy + sr * sp * sy,
      ],
    };
  });
}

function slerp(a, b, t) {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = dot < 0 ? -1 : 1;
  dot *= sign;
  let s0 = 1 - t;
  let s1 = t;
  if (dot < 0.9999) {
    const omega = Math.acos(dot);
    const sin = Math.sin(omega);
    s0 = Math.sin((1 - t) * omega) / sin;
    s1 = Math.sin(t * omega) / sin;
  }
  return a.map((v, k) => s0 * v + s1 * sign * b[k]);
}
const mixPoses = (a, b, t) =>
  a.map((pose, i) => ({
    pos: pose.pos.map((v, k) => v + (b[i].pos[k] - v) * t),
    quat: slerp(pose.quat, b[i].quat, t),
  }));

const mul34 = (a, b) =>
  a.map((row) =>
    [0, 1, 2, 3].map(
      (c) =>
        row[0] * b[0][c] +
        row[1] * b[1][c] +
        row[2] * b[2][c] +
        (c === 3 ? row[3] : 0),
    ),
  );
const quatMatrix = ([x, y, z, w], [px, py, pz]) => [
  [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), px],
  [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), py],
  [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y), pz],
];
function worldOf(bones, poses) {
  const world = [];
  bones.forEach((bone, b) => {
    const local = quatMatrix(poses[b].quat, poses[b].pos);
    world[b] = bone.parent < 0 ? local : mul34(world[bone.parent], local);
  });
  return world;
}
const apply = (m, v, isNormal) =>
  m.map(
    (row) =>
      row[0] * v[0] + row[1] * v[1] + row[2] * v[2] + (isNormal ? 0 : row[3]),
  );
// Inversa de una transformación afín (rotación y traslación)
function inverse34(m) {
  const r = [0, 1, 2].map((i) => [0, 1, 2].map((j) => m[j][i]));
  const t = [0, 1, 2].map(
    (i) => -(r[i][0] * m[0][3] + r[i][1] * m[1][3] + r[i][2] * m[2][3]),
  );
  return r.map((row, i) => [...row, t[i]]);
}

const model = open(input);
const { mdl, bones } = model;

// Texturas y pieles (en el propio .mdl o en el ...t.mdl de los originales)
const texPath = input.replace(/\.mdl$/i, "t.mdl");
const tex =
  i32(mdl, 180) === 0 && existsSync(texPath) ? readFileSync(texPath) : mdl;
const textures = [];
for (let t = 0; t < i32(tex, 180); t++) {
  const o = i32(tex, 184) + t * 80;
  textures.push({
    name: cstr(tex, o, 64),
    flags: i32(tex, o + 64),
    width: i32(tex, o + 68),
    height: i32(tex, o + 72),
    index: i32(tex, o + 76),
  });
}
if (skin >= i32(tex, 196))
  throw new Error(`${input}: no tiene la piel ${skin}`);
const skinRefs = [];
for (let s = 0; s < i32(tex, 192); s++)
  skinRefs.push(
    tex.readInt16LE(i32(tex, 200) + (skin * i32(tex, 192) + s) * 2),
  );

// Mallas del cuerpo por defecto, agrupadas por textura. Cada vértice de salida recuerda de qué vértice y normal del
// modelo viene para recalcular su posición en cada pose.
const groups = new Map();
const parts = [];
for (let p = 0; p < i32(mdl, 204); p++) {
  const part = i32(mdl, 208) + p * 76;
  const choice = bodies[p] ?? 0;
  if (choice >= i32(mdl, part + 64))
    throw new Error(`${input}: la parte ${p} no tiene el submodelo ${choice}`);
  const sub = i32(mdl, part + 72) + choice * 112;
  const data = { verts: [], vertBones: [], norms: [], normBones: [] };
  for (let v = 0; v < i32(mdl, sub + 80); v++) {
    data.verts.push(
      [0, 1, 2].map((k) => f32(mdl, i32(mdl, sub + 88) + v * 12 + k * 4)),
    );
    data.vertBones.push(mdl[i32(mdl, sub + 84) + v]);
  }
  for (let n = 0; n < i32(mdl, sub + 92); n++) {
    data.norms.push(
      [0, 1, 2].map((k) => f32(mdl, i32(mdl, sub + 100) + n * 12 + k * 4)),
    );
    data.normBones.push(mdl[i32(mdl, sub + 96) + n]);
  }
  parts.push(data);
  for (let m = 0; m < i32(mdl, sub + 72); m++) {
    const mesh = i32(mdl, sub + 76) + m * 20;
    const texIndex = skinRefs[i32(mdl, mesh + 8)];
    const { width, height } = textures[texIndex];
    if (!groups.has(texIndex))
      groups.set(texIndex, { pos: [], nrm: [], uv: [], idx: [], src: [] });
    const g = groups.get(texIndex);
    let cmd = i32(mdl, mesh + 4);
    for (
      let count = mdl.readInt16LE(cmd);
      count !== 0;
      count = mdl.readInt16LE(cmd)
    ) {
      const isFan = count < 0;
      const n = Math.abs(count);
      cmd += 2;
      const strip = [];
      for (let k = 0; k < n; k++, cmd += 8) {
        const [vi, ni, s, t] = [0, 1, 2, 3].map((q) =>
          mdl.readInt16LE(cmd + q * 2),
        );
        g.pos.push(0, 0, 0);
        g.nrm.push(0, 0, 0);
        g.uv.push(s / width, t / height);
        g.src.push({ data, vi, ni });
        strip.push(g.src.length - 1);
      }
      for (let k = 2; k < n; k++) {
        if (isFan) g.idx.push(strip[0], strip[k], strip[k - 1]);
        else if (k % 2 === 0) g.idx.push(strip[k - 2], strip[k], strip[k - 1]);
        else g.idx.push(strip[k - 1], strip[k], strip[k - 2]);
      }
    }
  }
}

// Color de equipo: las texturas «remapN_a_b_c» tienen un rango de paleta de color de arriba (a..b) y otro de abajo (b+1..c)
const TEAMS = { red: [215, 45, 40], blu: [48, 98, 215] };
const teamColor = process.env.TEAM
  ? (TEAMS[process.env.TEAM] ??
    [1, 3, 5].map((o) => parseInt(process.env.TEAM.slice(o, o + 2), 16)))
  : null;
function textureRgba({ name, flags, width, height, index }) {
  const masked = (flags & 0x40) !== 0;
  const palette = index + width * height;
  // «DM_Base» (los edificios de TFC) usa los rangos de siempre del motor: 160-191 y 192-223
  const range =
    /^remap\d+_(\d+)_(\d+)_(\d+)/i.exec(name) ??
    (/^dm_base/i.test(name) ? [name, "160", "191", "223"] : null);
  const rgba = Buffer.alloc(width * height * 4);
  for (let px = 0; px < width * height; px++) {
    const c = tex[index + px];
    let rgb = [0, 1, 2].map((k) => tex[palette + c * 3 + k]);
    if (teamColor && range && c >= Number(range[1]) && c <= Number(range[3])) {
      // El brillo de la paleta original se conserva y se tiñe con el color del equipo
      const luma = (0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]) / 255;
      const k = Math.min(1.25, 0.25 + luma * 1.3);
      rgb = teamColor.map((v) => Math.min(255, v * k));
    }
    rgba.set([...rgb, masked && c === 255 ? 0 : 255], px * 4);
  }
  return { rgba, masked };
}

const group_list = [...groups.entries()].map(([texIndex, g]) => {
  const { width, height } = textures[texIndex];
  const { rgba, masked } = textureRgba(textures[texIndex]);
  // Cromado: el motor calcula sus coordenadas según hacia dónde mira cada cara, no usa las guardadas
  const chrome = (textures[texIndex].flags & 0x02) !== 0;
  return {
    ...g,
    chrome,
    rgba,
    width,
    height,
    ...(masked && { alphaMode: "MASK" }),
  };
});

// Poses del modelo en un fotograma: las posiciones y normales de cada vértice con los huesos de esa pose
function setVertices(poses, first, morphs) {
  const world = worldOf(bones, poses);
  for (const g of group_list) {
    const morph = morphs ? new Array(g.pos.length).fill(0) : null;
    g.src.forEach(({ data, vi, ni }, i) => {
      const [x, y, z] = apply(world[data.vertBones[vi]], data.verts[vi], false);
      const [nx, ny, nz] = apply(
        world[data.normBones[ni]],
        data.norms[ni],
        true,
      );
      const at = i * 3;
      // Fijadas para el punto de vista de frente, con la primera pose
      if (first && g.chrome) {
        const size = Math.hypot(nx, ny, nz) || 1;
        g.uv[i * 2] = 0.5 + (0.5 * ny) / size;
        g.uv[i * 2 + 1] = 0.5 - (0.5 * nz) / size;
      }
      // Z hacia arriba (GoldSrc) a Y hacia arriba (glTF)
      if (first) {
        g.pos[at] = x;
        g.pos[at + 1] = z;
        g.pos[at + 2] = -y;
        g.nrm[at] = nx;
        g.nrm[at + 1] = nz;
        g.nrm[at + 2] = -ny;
      }
      if (morph) {
        morph[at] = x - g.pos[at];
        morph[at + 1] = z - g.pos[at + 1];
        morph[at + 2] = -y - g.pos[at + 2];
      }
    });
    if (morph) (g.morphs ??= []).push(morph);
  }
  return world;
}

// El arma en la mano: matriz que lleva el arma (horneada en su propia pose de reposo) a donde la deja el hueso del jugador
let attach = null;
if (process.env.ATTACH) {
  const [boneName, weaponPath] = process.env.ATTACH.split("|");
  const weapon = open(weaponPath);
  const playerBone = bones.findIndex((b) => b.name === boneName);
  const weaponBone = weapon.bones.findIndex((b) => b.name === boneName);
  if (playerBone < 0 || weaponBone < 0)
    throw new Error(`ATTACH: falta el hueso ${boneName}`);
  const rest = worldOf(weapon.bones, poseOf(weapon, weapon.seqs[0], 0, 0))[
    weaponBone
  ];
  attach = { bone: playerBone, inverse: inverse34(rest) };
}
// GoldSrc (x, y, z) a glTF (x, z, -y): la matriz cambia de base y se guarda por columnas
function toGltf(m) {
  const C = [
    [1, 0, 0],
    [0, 0, 1],
    [0, -1, 0],
  ];
  const R = [0, 1, 2].map((r) => [0, 1, 2].map((c) => m[r][c]));
  const CR = C.map((row) =>
    [0, 1, 2].map(
      (c) => row[0] * R[0][c] + row[1] * R[1][c] + row[2] * R[2][c],
    ),
  );
  const out = CR.map((row) =>
    [0, 1, 2].map(
      (c) => row[0] * C[c][0] + row[1] * C[c][1] + row[2] * C[c][2],
    ),
  );
  const t = C.map(
    (row) => row[0] * m[0][3] + row[1] * m[1][3] + row[2] * m[2][3],
  );
  return [
    out[0][0],
    out[1][0],
    out[2][0],
    0,
    out[0][1],
    out[1][1],
    out[2][1],
    0,
    out[0][2],
    out[1][2],
    out[2][2],
    0,
    t[0],
    t[1],
    t[2],
    1,
  ];
}

// Pose de una secuencia en un fotograma; con dos mezclas, la fracción va entre ellas (por ejemplo la inclinación al apuntar)
function sequencePose({ seq, blend }, frame) {
  if (seq.blends < 2) return poseOf(model, seq, 0, frame);
  const at = blend * (seq.blends - 1);
  const lo = Math.min(seq.blends - 2, Math.floor(at));
  return mixPoses(
    poseOf(model, seq, lo, frame),
    poseOf(model, seq, lo + 1, frame),
    at - lo,
  );
}

const clipInfo = {};
let start = 0;
let baseSet = false;
for (const spec of (process.env.ANIM ?? "").split(",").filter(Boolean)) {
  const [clip, rest] = spec.split("=");
  const [seqPart, countPart, mode] = rest.split(":");
  // «torso+marcha»: la marcha (run2, walk2handed…) solo mueve las piernas y avanza con el clip; el torso queda en su
  // primer fotograma. Así lo monta el motor de GoldSrc: desde el muslo en adelante manda la secuencia de la marcha.
  const [top, gait] = seqPart.split("+").map((text) => {
    const [name, blendPart] = text.split("@");
    const seq = model.seqs.find((s) => s.name === name);
    if (!seq) throw new Error(`secuencia no encontrada: ${name}`);
    return { seq, blend: Number(blendPart ?? 0) };
  });
  const drive = (gait ?? top).seq;
  const count = Number(countPart) || 1;
  const loop = mode === "loop";
  const attachFrames = [];
  for (let k = 0; k < count; k++) {
    const frame = loop
      ? Math.floor((k * drive.frames) / count)
      : count === 1
        ? // AT=0..1 elige el momento de la secuencia cuando solo se pide una pose
          Math.round(Number(process.env.AT ?? 0) * (drive.frames - 1))
        : Math.round((k * (drive.frames - 1)) / (count - 1));
    let poses = sequencePose(top, gait ? 0 : frame);
    if (gait) {
      const legs = sequencePose(gait, frame);
      const first = bones.findIndex((b) => /Thigh|Leg$/.test(b.name));
      poses = poses.map((pose, b) => (b >= first ? legs[b] : pose));
    }
    const world = setVertices(poses, !baseSet, true);
    if (attach)
      attachFrames.push(toGltf(mul34(world[attach.bone], attach.inverse)));
    baseSet = true;
  }
  clipInfo[clip] = {
    ...(attach && { attach: attachFrames }),
    start,
    count,
    loop,
    seconds: Number((drive.frames / drive.fps).toFixed(2)),
  };
  start += count;
}
// Sin animaciones, el modelo sale en la pose del fotograma 0 de su primera secuencia
if (!baseSet) setVertices(poseOf(model, model.seqs[0], 0, 0), true, false);

const { triangles, kilobytes } = await writeGlb(
  output,
  group_list,
  "ValveDex goldsrc-anim-to-glb",
  Object.keys(clipInfo).length ? { clips: clipInfo } : undefined,
);
console.log(
  `${output}: ${group_list.length} texturas, ${triangles} triángulos, ${kilobytes} KB`,
);
