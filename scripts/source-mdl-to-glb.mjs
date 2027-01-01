// Convierte un modelo del motor Source (.mdl v44-49 + .vvd + .vtx) a .glb, leyéndolo de los VPK del juego.
// Pose: la de referencia (brazos abiertos) o, con [brazos], con los brazos bajados: un número de grados o «auto»
// (los baja hasta dejarlos junto al cuerpo). Los ojos se pintan proyectando el iris, como hace el motor.
// Uso: node scripts/source-mdl-to-glb.mjs <carpeta del juego> <mod> <modelo> <salida.glb> [cuerpos] [piel] [brazos]
//   node scripts/source-mdl-to-glb.mjs "H:/SteamLibrary/steamapps/common/Half-Life 2" hl2 models/weapons/w_crowbar.mdl w_crowbar.glb
// <mod>: hl2, episodic o ep2 (ep2 lee antes de episodic y de hl2); l4d o l4d2 con la carpeta de Left 4 Dead o Left 4 Dead 2; tf con la de Team Fortress 2; portal, portal2 y cstrike con las de Portal, Portal 2 y Counter-Strike: Source. [cuerpos]: submodelo de cada parte, como 0,1,0.
import fs from "node:fs";
import { openMount } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";
import { writeGlb } from "./lib/glb.mjs";
import { createAnimator } from "./lib/mdl-anim.mjs";

const [root, mod, modelPath, output, bodiesArg, skinArg, armsArg] =
  process.argv.slice(2);
if (!root || !mod || !modelPath || !output)
  throw new Error(
    "Uso: node scripts/source-mdl-to-glb.mjs <carpeta del juego> <mod> <modelo> <salida.glb> [cuerpos] [piel]",
  );
const bodies = bodiesArg ? bodiesArg.split(",").map(Number) : [];
const skin = Number(skinArg ?? 0);
if ([...bodies, skin].some((n) => !Number.isInteger(n) || n < 0))
  throw new Error("Cuerpos y piel deben ser enteros desde 0");

// ROLL_X=<grados> gira el modelo sobre X al escribirlo: los agentes de CS:GO vienen tumbados en su pose de referencia
const ROLL = (Number(process.env.ROLL_X) || 0) * (Math.PI / 180);
const rollX = (x, y, z) => [
  x,
  y * Math.cos(ROLL) - z * Math.sin(ROLL),
  y * Math.sin(ROLL) + z * Math.cos(ROLL),
];

const MOUNTS = {
  hl2: ["hl2"],
  episodic: ["episodic", "hl2"],
  ep2: ["ep2", "episodic", "hl2"],
  l4d: ["left4dead"],
  l4d2: ["update", "left4dead2_dlc2", "left4dead2_dlc1", "left4dead2"],
  tf: ["tf", "hl2"],
  portal: ["portal", "hl2"],
  portal2: ["portal2_dlc2", "portal2_dlc1", "portal2"],
  cstrike: ["cstrike", "hl2"],
  // Counter-Strike: Global Offensive (carpeta «csgo legacy»: la instalación actual es Source 2 y no trae estos modelos)
  csgo: ["csgo"],
};
if (!MOUNTS[mod])
  throw new Error(`Mod desconocido: ${mod} (${Object.keys(MOUNTS)})`);
// LOOSE_DIR=<carpeta>: archivos sueltos que ganan a los VPK (por ejemplo, los empaquetados dentro de un mapa)
const mounted = openMount(root, MOUNTS[mod]);
const loose = process.env.LOOSE_DIR;
const looseFile = (p) =>
  loose && `${loose}/${p.replace(/\\/g, "/").toLowerCase()}`;
const vpk = {
  has: (p) => (loose && fs.existsSync(looseFile(p))) || mounted.has(p),
  read: (p) =>
    loose && fs.existsSync(looseFile(p))
      ? fs.readFileSync(looseFile(p))
      : mounted.read(p),
};

const base = modelPath.replace(/\.mdl$/i, "");
const mdl = vpk.read(modelPath);
if (!mdl) throw new Error(`${modelPath}: no está en los VPK de ${mod}`);
if (
  mdl.toString("latin1", 0, 4) !== "IDST" ||
  mdl.readInt32LE(4) < 44 ||
  mdl.readInt32LE(4) > 49
)
  throw new Error(
    `${modelPath}: no es un .mdl de Source v44-49 (versión ${mdl.readInt32LE(4)})`,
  );
const vvd = vpk.read(`${base}.vvd`);
const vtx = vpk.read(`${base}.dx90.vtx`) ?? vpk.read(`${base}.dx80.vtx`);
if (!vvd || !vtx) throw new Error(`${modelPath}: faltan el .vvd o el .vtx`);
const checksum = mdl.readInt32LE(8);
if (vvd.readInt32LE(8) !== checksum || vtx.readInt32LE(16) !== checksum)
  throw new Error(
    `${modelPath}: el .mdl, el .vvd y el .vtx no son del mismo modelo`,
  );

const i32 = (b, o) => b.readInt32LE(o);
const u16 = (b, o) => b.readUInt16LE(o);
const cstr = (b, o) => b.toString("latin1", o, b.indexOf(0, o));

// Vértices del .vvd (nivel de detalle 0). Con "fixups" se recomponen a partir de trozos.
const vertexStart = i32(vvd, 56);
const vertexIndexes = [];
if (i32(vvd, 48) === 0) {
  for (let v = 0; v < i32(vvd, 16); v++) vertexIndexes.push(v);
} else {
  for (let f = 0; f < i32(vvd, 48); f++) {
    const fixup = i32(vvd, 52) + f * 12;
    if (i32(vvd, fixup) < 0) continue;
    for (let v = 0; v < i32(vvd, fixup + 8); v++)
      vertexIndexes.push(i32(vvd, fixup + 4) + v);
  }
}
// Pose con los brazos bajados (solo esqueletos ValveBiped). Los vértices del .vvd vienen en la pose de
// referencia (brazos abiertos): se gira cada brazo y se deforman los vértices con sus pesos de hueso.
// Matrices 3x4 como en el SDK: poseToBone lleva de modelo a hueso, así que su inversa es el hueso en el modelo.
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
const inv34 = (m) => {
  const t = [0, 1, 2].map((c) => [0, 1, 2].map((r) => m[r][c]));
  return t.map((row) => [
    ...row,
    -(row[0] * m[0][3] + row[1] * m[1][3] + row[2] * m[2][3]),
  ]);
};
function readBones() {
  const count = i32(mdl, 156);
  const list = [];
  for (let b = 0; b < count; b++) {
    const o = i32(mdl, 160) + b * 216;
    const poseToBone = [0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => mdl.readFloatLE(o + 96 + (r * 4 + c) * 4)),
    );
    list.push({
      name: cstr(mdl, o + i32(mdl, o)),
      parent: i32(mdl, o + 4),
      poseToBone,
      world: inv34(poseToBone),
    });
  }
  return list;
}
const bones = readBones();
const sub = (a, b) => a.map((x, k) => x - b[k]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const length = Math.hypot(...a) || 1;
  return a.map((x) => x / length);
};
const origin = (m) => m.map((row) => row[3]);

// Baja los brazos girando cada uno sobre su hombro, en el espacio del modelo: vale para cualquier esqueleto
// (ValveBiped, el «bip_» de Team Fortress 2…). Devuelve el mundo de cada hueso en la pose nueva, o null si
// el modelo no tiene brazos (un robot, una torreta, un arma).
function lowerArms(mode) {
  const world = bones.map((bone) => bone.world);
  // El brazo es el padre del codo: así no importa cómo llame cada esqueleto al hueso (UpperArm, bicep, upperArm…)
  const isElbow = (name) =>
    /elbow|fore_?arm|lower_?arm|arm2_/i.test(name) &&
    !/twist|ulna|roll/i.test(name);
  const elbowOf = new Map();
  bones.forEach((bone, b) => {
    const arm = bone.parent;
    if (
      isElbow(bone.name) &&
      arm >= 0 &&
      !isElbow(bones[arm].name) &&
      !elbowOf.has(arm)
    )
      elbowOf.set(arm, b);
  });
  if (elbowOf.size === 0) return null;
  const descends = (b, ancestor) => {
    for (let p = b; p >= 0; p = bones[p].parent)
      if (p === ancestor) return true;
    return false;
  };
  // «Abajo» sale del esqueleto: algunos modelos (Team Fortress 2) vienen tumbados, con la cabeza hacia +Y
  const average = (pattern) => {
    const found = bones.filter((bone) => pattern.test(bone.name));
    return found.length
      ? [0, 1, 2].map(
          (k) =>
            found.reduce((sum, bone) => sum + bone.world[k][3], 0) /
            found.length,
        )
      : null;
  };
  const centre = average(/^/);
  const top = average(/head|neck|eye/i);
  const bottom = average(/foot|toe|ankle/i);
  // Cabeza y pies si existen (el robot de Portal 2 no tiene «head»), si no, la cabeza contra el centro
  const upward = top ? sub(top, bottom ?? centre) : [0, 0, 1];
  const axis = [0, 1, 2].reduce((best, k) =>
    Math.abs(upward[k]) > Math.abs(upward[best]) ? k : best,
  );
  const down = [0, 1, 2].map((k) => (k === axis ? -Math.sign(upward[k]) : 0));
  // Los brazos quedan a 14 grados de la vertical: pegados al cuerpo sin atravesarlo
  const rest = (14 * Math.PI) / 180;
  for (const [arm, elbow] of elbowOf) {
    const shoulder = origin(world[arm]);
    const direction = unit(sub(origin(world[elbow]), shoulder));
    const toDown = Math.acos(Math.max(-1, Math.min(1, dot(direction, down))));
    const wanted =
      mode === "auto" ? toDown - rest : (Number(mode) * Math.PI) / 180;
    const angle = Math.min(wanted, toDown - rest);
    if (!(angle > 0)) continue;
    const [x, y, z] = unit(cross(direction, down));
    const [c, sn, t] = [Math.cos(angle), Math.sin(angle), 1 - Math.cos(angle)];
    // Giro de Rodrigues alrededor del eje, con el hombro como centro
    const r = [
      [t * x * x + c, t * x * y - sn * z, t * x * z + sn * y],
      [t * x * y + sn * z, t * y * y + c, t * y * z - sn * x],
      [t * x * z - sn * y, t * y * z + sn * x, t * z * z + c],
    ];
    const turn = r.map((row, k) => [...row, shoulder[k] - dot(row, shoulder)]);
    bones.forEach((bone, b) => {
      if (descends(b, arm)) world[b] = mul34(turn, world[b]);
    });
    // Un antebrazo que sigue doblado hacia delante (los zombis caminan con los brazos en garra) se baja también
    if (mode === "auto") {
      const kids = bones
        .map((bone, b) => b)
        .filter(
          (b) =>
            bones[b].parent === elbow && !/twist|roll/i.test(bones[b].name),
        );
      const hand =
        kids.find((b) => /hand|wrist/i.test(bones[b].name)) ?? kids[0];
      if (hand !== undefined) {
        const pivot = origin(world[elbow]);
        const lower = unit(sub(origin(world[hand]), pivot));
        const bent = Math.acos(Math.max(-1, Math.min(1, dot(lower, down))));
        if (bent > (35 * Math.PI) / 180) {
          const spin = bent - rest;
          const [ax, ay, az] = unit(cross(lower, down));
          const [cc, ss, tt] = [
            Math.cos(spin),
            Math.sin(spin),
            1 - Math.cos(spin),
          ];
          const rr = [
            [tt * ax * ax + cc, tt * ax * ay - ss * az, tt * ax * az + ss * ay],
            [tt * ax * ay + ss * az, tt * ay * ay + cc, tt * ay * az - ss * ax],
            [tt * ax * az - ss * ay, tt * ay * az + ss * ax, tt * az * az + cc],
          ];
          const turnElbow = rr.map((row, k) => [
            ...row,
            pivot[k] - dot(row, pivot),
          ]);
          bones.forEach((bone, b) => {
            if (descends(b, elbow)) world[b] = mul34(turnElbow, world[b]);
          });
        }
      }
    }
  }
  return world;
}
if (armsArg && armsArg !== "auto" && !(Number(armsArg) >= 0))
  throw new Error("[brazos] debe ser un número de grados o «auto»");
const posedWorld = armsArg && armsArg !== "0" ? lowerArms(armsArg) : null;
// Mundo de cada hueso en la pose final (la de referencia si no se bajan los brazos)
const boneWorld = posedWorld ?? bones.map((bone) => bone.world);
// Matriz de cada hueso para un vértice: pose nueva * pose a hueso
const skinMatrices = posedWorld
  ? bones.map((bone, b) => mul34(posedWorld[b], bone.poseToBone))
  : null;
// BONEMERGE="modelo del personaje|secuencia": como hace el motor, cada hueso del arma toma el sitio del hueso del mismo
// nombre del personaje en el primer fotograma (la medigun tiene uno por mano); sale ya colocada en sus manos
function mergedMatrices(spec) {
  const [character, sequence] = spec.split("|");
  const animator = createAnimator(
    vpk,
    character,
    MOUNTS[mod].map((folder) => `${root}/${folder}`),
  );
  const ref = animator.find(sequence);
  if (!ref) throw new Error(`BONEMERGE: secuencia no encontrada: ${sequence}`);
  const poses = animator.sample(animator.describe(ref), 0);
  const world = [];
  animator.bones.forEach((bone, b) => {
    const { pos, quat } = poses[b] ?? bone;
    const [x, y, z, w] = quat;
    const local = [
      [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ].map((row, k) => [...row, pos[k]]);
    world[b] = bone.parent < 0 ? local : mul34(world[bone.parent], local);
  });
  const merged = bones.map((bone) => {
    const found = animator.bones.findIndex((other) => other.name === bone.name);
    return found < 0 ? null : mul34(world[found], bone.poseToBone);
  });
  // Un hueso propio del arma sigue a su padre, o al primero que coincida
  const any = merged.find(Boolean);
  if (!any) throw new Error("BONEMERGE: no coincide ningún hueso");
  bones.forEach((bone, b) => (merged[b] ??= merged[bone.parent] ?? any));
  return merged;
}
const weaponMatrices = process.env.BONEMERGE
  ? mergedMatrices(process.env.BONEMERGE)
  : null;
const apply = (m, v, isNormal) =>
  m.map(
    (row) =>
      row[0] * v[0] + row[1] * v[1] + row[2] * v[2] + (isNormal ? 0 : row[3]),
  );

const vertexAt = (i, matrices = weaponMatrices ?? skinMatrices) => {
  const o = vertexStart + vertexIndexes[i] * 48;
  let pos = [0, 1, 2].map((k) => vvd.readFloatLE(o + 16 + k * 4));
  let nrm = [0, 1, 2].map((k) => vvd.readFloatLE(o + 28 + k * 4));
  if (matrices) {
    const [sp, sn] = [
      [0, 0, 0],
      [0, 0, 0],
    ];
    for (let k = 0; k < vvd[o + 15]; k++) {
      const weight = vvd.readFloatLE(o + k * 4);
      const m = matrices[vvd[o + 12 + k]];
      apply(m, pos, false).forEach((x, a) => (sp[a] += x * weight));
      apply(m, nrm, true).forEach((x, a) => (sn[a] += x * weight));
    }
    [pos, nrm] = [sp, sn];
  }
  return { pos, nrm, uv: [vvd.readFloatLE(o + 40), vvd.readFloatLE(o + 44)] };
};

// Pieles: cada malla apunta a una textura mediante la tabla de la familia elegida
const skinRefCount = i32(mdl, 220);
if (skin >= i32(mdl, 224))
  throw new Error(
    `${modelPath}: no tiene la piel ${skin} (familias: ${i32(mdl, 224)})`,
  );
const skinRef = (material) =>
  mdl.readInt16LE(i32(mdl, 228) + (skin * skinRefCount + material) * 2);

// Triángulos de un grupo de tiras del .vtx. El tamaño del encabezado cambia entre versiones: se prueba cada uno.
function readStripGroups(mesh, headerSize) {
  const groups = [];
  for (let g = 0; g < i32(vtx, mesh); g++) {
    const sg = mesh + i32(vtx, mesh + 4) + g * headerSize;
    const [numVerts, vertOffset, numIndices, indexOffset] = [0, 4, 8, 12].map(
      (k) => i32(vtx, sg + k),
    );
    const origin = [];
    for (let v = 0; v < numVerts; v++)
      origin.push(u16(vtx, sg + vertOffset + v * 9 + 4));
    const index = [];
    for (let n = 0; n < numIndices; n++) {
      const value = u16(vtx, sg + indexOffset + n * 2);
      if (value >= numVerts) throw new Error("índice fuera de rango");
      index.push(value);
    }
    groups.push({ origin, index, flags: vtx[sg + 24] });
  }
  return groups;
}
function stripGroups(mesh) {
  for (const size of [25, 33]) {
    try {
      return readStripGroups(mesh, size);
    } catch {
      /* se prueba el siguiente tamaño */
    }
  }
  throw new Error("no se pudo leer un grupo de tiras del .vtx");
}

// Recorre partes del cuerpo -> submodelo elegido -> mallas del nivel 0, agrupando por textura
const groups = new Map();
const bodyPartCount = i32(mdl, 232);
if (bodyPartCount !== i32(vtx, 28))
  throw new Error("el .mdl y el .vtx no coinciden en las partes del cuerpo");
for (let p = 0; p < bodyPartCount; p++) {
  const part = i32(mdl, 236) + p * 16;
  const choice = bodies[p] ?? 0;
  if (choice >= i32(mdl, part + 4))
    throw new Error(
      `${modelPath}: la parte ${p} no tiene el submodelo ${choice}`,
    );
  const model = part + i32(mdl, part + 12) + choice * 148;
  const meshCount = i32(mdl, model + 72);
  if (meshCount === 0) continue; // submodelo vacío («blank»)
  const firstVertex = i32(mdl, model + 84) / 48;
  // Globos oculares del submodelo: centro, ejes y tamaño del iris, en el espacio de su hueso
  const eyeballs = Array.from({ length: i32(mdl, model + 100) }, (_, e) => {
    const o = model + i32(mdl, model + 104) + e * 172;
    const vec = (at) => [0, 1, 2].map((k) => mdl.readFloatLE(o + at + k * 4));
    const m = boneWorld[i32(mdl, o + 4)];
    const center = apply(m, vec(8), false);
    const forward = unit(apply(m, vec(40), true));
    const right = unit(cross(forward, apply(m, vec(28), true)));
    return {
      center,
      right,
      up: unit(cross(right, forward)),
      // Cuántas veces cabe la textura del iris en una unidad: 1,47 en Alyx da un iris de medio centímetro largo
      scale: mdl.readFloatLE(o + 60) || 1,
    };
  });

  const vtxPart = i32(vtx, 32) + p * 8;
  const vtxModel = vtxPart + i32(vtx, vtxPart + 4) + choice * 8;
  const lod = vtxModel + i32(vtx, vtxModel + 4);
  if (i32(vtx, lod) !== meshCount)
    throw new Error("el .mdl y el .vtx no coinciden en las mallas");

  for (let m = 0; m < meshCount; m++) {
    const mesh = model + i32(mdl, model + 76) + m * 116;
    const texIndex = skinRef(i32(mdl, mesh));
    const vertexOffset = i32(mdl, mesh + 12);
    // Una malla de ojo (tipo 1) lleva el índice de su globo: su textura es el iris proyectado
    const eye =
      i32(mdl, mesh + 24) === 1 ? eyeballs[i32(mdl, mesh + 28)] : null;
    if (!groups.has(texIndex))
      groups.set(texIndex, {
        pos: [],
        nrm: [],
        uv: [],
        idx: [],
        remap: new Map(),
      });
    const g = groups.get(texIndex);
    const push = (global) => {
      if (!g.remap.has(global)) {
        const v = vertexAt(global);
        // Z hacia arriba (Source) a Y hacia arriba (glTF), como el conversor de GoldSrc
        g.pos.push(...rollX(v.pos[0], v.pos[2], -v.pos[1]));
        g.nrm.push(...rollX(v.nrm[0], v.nrm[2], -v.nrm[1]));
        if (eye) {
          const from = sub(v.pos, eye.center);
          g.uv.push(
            0.5 - dot(from, eye.right) * eye.scale,
            0.5 - dot(from, eye.up) * eye.scale,
          );
          g.eye = true;
        } else {
          g.uv.push(v.uv[0], v.uv[1]);
        }
        g.remap.set(global, g.pos.length / 3 - 1);
      }
      return g.remap.get(global);
    };
    for (const sg of stripGroups(lod + i32(vtx, lod + 4) + m * 9)) {
      const global = sg.index.map((i) =>
        push(firstVertex + vertexOffset + sg.origin[i]),
      );
      // Las tiras del .vtx son «trilist»: de tres en tres. El sentido de giro se invierte (Direct3D → glTF).
      for (let t = 0; t + 2 < global.length; t += 3)
        g.idx.push(global[t], global[t + 2], global[t + 1]);
    }
  }
}

// Animaciones (ANIM="nombre=Secuencia@mezcla:fotogramas[:loop],..."): cada clip se hornea en N poses que se guardan como
// objetivos de morfado (diferencia de posición de cada vértice respecto a la pose base). Los fotogramas se reparten a lo largo
// de la secuencia; con «loop» no se repite el último, para que el ciclo cierre sin salto.
const clipInfo = {};
const attach = {};
if (process.env.ANIM) {
  const folders = MOUNTS[mod].map((folder) => `${root}/${folder}`);
  const animator = createAnimator(vpk, modelPath, folders);
  const qmat = (q, p) => {
    const [x, y, z, w] = q;
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), p[0]],
      [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), p[1]],
      [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y), p[2]],
    ];
  };
  const bakeFrame = (poses) => {
    const world = [];
    animator.bones.forEach((bone, b) => {
      const pose = poses[b] ?? { pos: bone.pos, quat: bone.quat };
      const local = qmat(pose.quat, pose.pos);
      world[b] = bone.parent < 0 ? local : mul34(world[bone.parent], local);
    });
    return bones.map((bone, b) => mul34(world[b], bone.poseToBone));
  };
  const qmul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  // Una capa se pone sobre una pose base: los huesos que define la capa sustituyen a los de la base y, si es aditiva
  // (delta), se suman a ellos
  const compose = (layer, base, delta) =>
    layer.map((pose, b) => {
      if (!pose) return base[b];
      if (!delta || !base[b]) return pose;
      return {
        pos: base[b].pos.map((v, k) => v + pose.pos[k]),
        quat: qmul(base[b].quat, pose.quat),
      };
    });
  // ATTACH="hueso|ruta del arma.mdl": en cada fotograma se guarda dónde queda el arma en la mano (hueso del personaje por la
  // matriz de su hueso raíz), ya en el espacio de glTF, para que el motor la mueva con la animación
  let attachBone = -1;
  let weaponToBone = null;
  if (process.env.ATTACH) {
    const [boneName, weaponPath] = process.env.ATTACH.split("|");
    attachBone = animator.bones.findIndex((b) => b.name === boneName);
    const weapon = vpk.read(weaponPath);
    if (attachBone < 0 || !weapon)
      throw new Error("ATTACH: hueso o arma no encontrados");
    const count = weapon.readInt32LE(156);
    for (let b = 0; b < count; b++) {
      const o = weapon.readInt32LE(160) + b * 216;
      const name = weapon.toString(
        "latin1",
        o + weapon.readInt32LE(o),
        weapon.indexOf(0, o + weapon.readInt32LE(o)),
      );
      if (name === boneName)
        weaponToBone = [0, 1, 2].map((r) =>
          [0, 1, 2, 3].map((c) => weapon.readFloatLE(o + 96 + (r * 4 + c) * 4)),
        );
    }
    if (!weaponToBone) throw new Error("ATTACH: el arma no tiene ese hueso");
  }
  const attachMatrix = (poses) => {
    const world = [];
    animator.bones.forEach((bone, b) => {
      const pose = poses[b] ?? { pos: bone.pos, quat: bone.quat };
      const local = qmat(pose.quat, pose.pos);
      world[b] = bone.parent < 0 ? local : mul34(world[bone.parent], local);
    });
    const m = mul34(world[attachBone], weaponToBone);
    // Source (x, y, z) a glTF (x, z, -y), en columnas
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
  };
  let start = 0;
  let baseSet = false;
  for (const spec of process.env.ANIM.split(",")) {
    const [clip, rest] = spec.split("=");
    const [seqPart, countPart, mode] = rest.split(":");
    // «Capa+Base1+Base2»: la capa sustituye (o suma, si es aditiva) los huesos que define sobre las bases, de arriba abajo.
    // Una base con «~» avanza con la capa (misma fracción de su duración); sin él se queda en su primer fotograma.
    // «Secuencia@auto» elige la mezcla que más se mueve.
    const resolve = (text) => {
      const sync = text.startsWith("~");
      const [name, blendPart] = text.replace(/^~/, "").split("@");
      const ref = animator.find(name);
      if (!ref) throw new Error(`secuencia no encontrada: ${name}`);
      let blend = blendPart === undefined ? undefined : Number(blendPart);
      if (blendPart === "auto") {
        const best = animator.bestBlend(ref);
        blend = best.blend;
        console.error(
          `  ${clip}: mezcla ${best.blend} (movimiento ${best.score.toFixed(2)})`,
        );
      }
      return {
        sync,
        info: animator.describe(ref, blend),
        delta: animator.isDelta(ref),
      };
    };
    // «Desde>Hasta»: un clip que cruza de la primera pose de una secuencia a la primera de otra (la caída de los modelos
    // de CS:GO, cuya muerte es solo una pose final porque el juego usa muñecos de trapo). Dura un segundo.
    const pair = seqPart.includes(">")
      ? seqPart.split(">").map((name) => {
          const ref = animator.find(name);
          if (!ref) throw new Error(`secuencia no encontrada: ${name}`);
          return animator.sample(animator.describe(ref), 0);
        })
      : null;
    const mixPoses = (a, b, t) =>
      animator.bones.map((bone, i) => {
        const pa = a[i] ?? { pos: bone.pos, quat: bone.quat };
        const pb = b[i] ?? { pos: bone.pos, quat: bone.quat };
        const sign =
          pa.quat.reduce((s, v, k) => s + v * pb.quat[k], 0) < 0 ? -1 : 1;
        const quat = pa.quat.map((v, k) => v + (sign * pb.quat[k] - v) * t);
        const len = Math.hypot(...quat) || 1;
        return {
          pos: pa.pos.map((v, k) => v + (pb.pos[k] - v) * t),
          quat: quat.map((v) => v / len),
        };
      });
    const [top, ...baseList] = pair
      ? [{ info: { frames: 30, fps: 30 }, delta: false }]
      : seqPart.split("+").map(resolve);
    const info = top.info;
    const count = Number(countPart) || 1;
    const loop = mode === "loop";
    for (let k = 0; k < count; k++) {
      const frame = loop
        ? Math.floor((k * info.frames) / count)
        : count === 1
          ? 0
          : Math.round((k * (info.frames - 1)) / (count - 1));
      let poses = pair
        ? mixPoses(
            pair[0],
            pair[1],
            // Arranca despacio y acelera al caer
            (count === 1 ? 0 : k / (count - 1)) ** 1.6,
          )
        : animator.sample(info, frame);
      if (baseList.length > 0) {
        // Una capa de una sola pose (CS:GO: la postura de correr con el arma) deja que la base avance por su cuenta
        const phase =
          info.frames > 1
            ? frame / (info.frames - 1)
            : loop
              ? k / count
              : count === 1
                ? 0
                : k / (count - 1);
        const baseFrame = (layer) =>
          layer.sync ? Math.round(phase * (layer.info.frames - 1)) : 0;
        const last = baseList[baseList.length - 1];
        let base = animator.sample(last.info, baseFrame(last));
        for (let i = baseList.length - 2; i >= 0; i--)
          base = compose(
            animator.sample(baseList[i].info, baseFrame(baseList[i])),
            base,
            baseList[i].delta,
          );
        poses = compose(poses, base, top.delta);
      }
      if (attachBone >= 0) (attach[clip] ??= []).push(attachMatrix(poses));
      const matrices = bakeFrame(poses);
      // La pose base es el primer fotograma del primer clip: así el modelo sale ya de pie y no en la pose de referencia
      const first = !baseSet;
      for (const g of groups.values()) {
        const morph = new Array(g.pos.length).fill(0);
        for (const [global, index] of g.remap) {
          const v = vertexAt(global, matrices);
          const at = index * 3;
          if (first) {
            g.pos[at] = v.pos[0];
            g.pos[at + 1] = v.pos[2];
            g.pos[at + 2] = -v.pos[1];
            g.nrm[at] = v.nrm[0];
            g.nrm[at + 1] = v.nrm[2];
            g.nrm[at + 2] = -v.nrm[1];
          }
          morph[at] = v.pos[0] - g.pos[at];
          morph[at + 1] = v.pos[2] - g.pos[at + 1];
          morph[at + 2] = -v.pos[1] - g.pos[at + 2];
        }
        (g.morphs ??= []).push(morph);
      }
      baseSet = true;
    }
    clipInfo[clip] = {
      ...(attach[clip] && { attach: attach[clip] }),
      start,
      count,
      loop,
      seconds: Number(
        (
          Math.max(
            info.frames,
            ...baseList.filter((l) => l.sync).map((l) => l.info.frames),
          ) / info.fps
        ).toFixed(2),
      ),
    };
    start += count;
  }
}

// SKIN="bind" o "clip=Secuencia,...": en vez de hornear poses, guarda el esqueleto (nombres de hueso del juego), los
// pesos de cada vértice y las animaciones. Así los brazos pueden seguir por nombre los huesos del arma, como en el juego
let rig;
if (process.env.SKIN) {
  if (posedWorld || process.env.ANIM)
    throw new Error("SKIN no se combina con [brazos] ni con ANIM");
  const rest = bones.map((_, b) => {
    const o = i32(mdl, 160) + b * 216;
    const at = (from, n) =>
      Array.from({ length: n }, (_, k) => mdl.readFloatLE(o + from + k * 4));
    return { pos: at(32, 3), quat: at(44, 4) };
  });
  for (const g of groups.values()) {
    g.joints = new Array((g.pos.length / 3) * 4).fill(0);
    g.weights = new Array((g.pos.length / 3) * 4).fill(0);
    for (const [global, index] of g.remap) {
      const o = vertexStart + vertexIndexes[global] * 48;
      for (let k = 0; k < vvd[o + 15]; k++) {
        g.joints[index * 4 + k] = vvd[o + 12 + k];
        g.weights[index * 4 + k] = vvd.readFloatLE(o + k * 4);
      }
    }
  }
  const clips = [];
  if (process.env.SKIN !== "bind") {
    const folders = MOUNTS[mod].map((folder) => `${root}/${folder}`);
    const animator = createAnimator(vpk, modelPath, folders);
    for (const spec of process.env.SKIN.split(",")) {
      // «clip=A+B+C»: varias secuencias seguidas (TF2 parte la inspección en empezar, sostener y terminar)
      const [name, sequences] = spec.split("=");
      const frames = [];
      const times = [];
      let end = 0;
      for (const sequence of sequences.split("+")) {
        // «Secuencia@4» elige una mezcla («@auto», la que más se mueve) y «Base^Capa» suma una capa aditiva a la base
        // «%Capa» solo pone piernas y pelvis: la marcha de CS:GO también trae brazos y soltaría el arma
        const load = (text) => {
          const legs = text.startsWith("%");
          const [label, blend = 0] = text.replace(/^%/, "").split("@");
          const ref = animator.find(label);
          if (!ref) throw new Error(`secuencia no encontrada: ${label}`);
          const found = animator.describe(
            ref,
            blend === "auto" ? animator.bestBlend(ref).blend : Number(blend),
          );
          return { ...found, legs };
        };
        // Se ponen todas las capas en orden. La última que se mueve marca la duración: una capa de una sola pose
        // (la de correr con el arma en CS:GO) deja que la base avance
        const [first, ...over] = sequence.split("^");
        const base = load(first);
        const layers = over.map(load);
        const info = layers.findLast((l) => l.frames > 1) ?? base;
        // SKIN_STEP=2 guarda uno de cada dos fotogramas (el visor interpola): los archivos pesan la mitad
        const step = Number(process.env.SKIN_STEP) || 1;
        for (let f = 0; f < info.frames; f += step) {
          let pose = animator.sample(base, f % base.frames);
          for (const over of layers) {
            const extra = animator.sample(over, f % over.frames, true);
            pose = pose.map((bone, i) => {
              const d = extra[i];
              const skip =
                over.legs &&
                !/pelvis|leg_|ankle|ball_|foot/i.test(animator.bones[i].name);
              if (!d || skip) return bone;
              if (!d.add) return d;
              const from = bone ?? rest[i];
              const [ax, ay, az, aw] = from.quat;
              const [bx, by, bz, bw] = d.quat;
              return {
                pos: from.pos.map((v, k) => v + d.pos[k]),
                quat: [
                  aw * bx + ax * bw + ay * bz - az * by,
                  aw * by - ax * bz + ay * bw + az * bx,
                  aw * bz + ax * by - ay * bx + az * bw,
                  aw * bw - ax * bx - ay * by - az * bz,
                ],
              };
            });
          }
          frames.push(pose);
          times.push(end + f / info.fps);
        }
        end += info.frames / info.fps;
      }
      clips.push({
        name,
        times,
        pos: bones.map((_, b) =>
          frames.flatMap((p) => p[b]?.pos ?? rest[b].pos),
        ),
        quat: bones.map((_, b) =>
          frames.flatMap((p) => p[b]?.quat ?? rest[b].quat),
        ),
      });
    }
  }
  // Pose a hueso en el espacio de glTF: la malla ya está girada, así que se deshace el giro antes (x, y, z) -> (x, -z, y)
  rig = {
    rotation: [-Math.SQRT1_2, 0, 0, Math.SQRT1_2],
    clips,
    bones: bones.map((bone, b) => {
      const m = bone.poseToBone.map((r) => [r[0], r[2], -r[1], r[3]]);
      return {
        name: bone.name,
        parent: bone.parent,
        ...rest[b],
        inverseBind: [0, 1, 2, 3].flatMap((col) => [
          m[0][col],
          m[1][col],
          m[2][col],
          col === 3 ? 1 : 0,
        ]),
      };
    }),
  };
}

// Materiales: .mdl -> nombre y carpetas -> .vmt -> $basetexture -> .vtf
const textureName = (i) => {
  const o = i32(mdl, 208) + i * 64;
  return cstr(mdl, o + i32(mdl, o));
};
const cdTextures = Array.from({ length: i32(mdl, 212) }, (_, c) =>
  cstr(mdl, i32(mdl, i32(mdl, 216) + c * 4))
    .replace(/[\\/]+/g, "/")
    .replace(/^\//, ""),
);
function parseVmt(text, depth = 0) {
  const clean = text.replace(/\/\/.*$/gm, "");
  const values = {};
  // La clave y el valor pueden ir entre comillas o sin ellas: "$additive" 1 en Half-Life 2, $baseTexture "…" en Left 4 Dead
  for (const [, quotedKey, bareKey, quoted, bare] of clean.matchAll(
    /(?:"([^"]+)"|(\$?[A-Za-z_][\w$]*))\s+(?:"([^"]*)"|([^\s"{}]+))/g,
  ))
    values[(quotedKey ?? bareKey).toLowerCase()] = quoted ?? bare;
  // Los «patch» incluyen otro material y solo cambian unas claves
  if (values.include && depth < 4) {
    const parent = vpk.read(values.include);
    if (parent)
      return { ...parseVmt(parent.toString("latin1"), depth + 1), ...values };
  }
  return values;
}
function findMaterial(name) {
  for (const cd of cdTextures) {
    const vmt = vpk.read(`materials/${cd}${name}.vmt`);
    if (vmt) return parseVmt(vmt.toString("latin1"));
  }
  return null;
}

// Algunas rutas de textura llevan una barra inicial (Portal: "/models/player/eyeball_l")
const readTexture = (path) =>
  vpk.read(
    `materials/${path.replace(/^[\/]+/, "").replace(/\.vtf$/i, "")}.vtf`,
  );

// Los infectados de Left 4 Dead 2 no traen color: el azul de la textura dice la zona (piel, tela o ribetes), el alfa el
// tono y la paleta (256×16) lo pinta. El juego elige filas al azar para variar la horda; aquí van siempre las mismas
function paintGradient(rgba, palette) {
  for (let p = 0; p < rgba.length; p += 4) {
    const zone = rgba[p + 2];
    const tone = rgba[p + 3] / 255;
    const [row, u] =
      zone > 192
        ? [2, tone * 56]
        : zone > 64
          ? [2, 57 + tone * 198]
          : [10, tone * 255];
    const at = (row * palette.width + Math.round(u)) * 4;
    for (let k = 0; k < 3; k++) rgba[p + k] = palette.rgba[at + k];
    rgba[p + 3] = 255;
  }
}

const missing = [];
const output_groups = [];
for (const [texIndex, g] of groups) {
  const name = textureName(texIndex);
  // El difuminado de las aspas lo anima el juego (proxy HeliBlade) y en reposo no se ve
  if (/blur/i.test(name)) continue;
  // SKIP_MATERIAL: expresión regular de materiales que no se dibujan (el cristal oscuro que tapa el ojo de Wheatley)
  if (
    process.env.SKIP_MATERIAL &&
    new RegExp(process.env.SKIP_MATERIAL, "i").test(name)
  )
    continue;
  const out = {
    name,
    pos: g.pos,
    nrm: g.nrm,
    uv: g.uv,
    idx: g.idx,
    morphs: g.morphs,
    joints: g.joints,
    weights: g.weights,
  };
  const material = findMaterial(name);
  // Un material aditivo (el cristal de las gafas de Kleiner) solo suma luz en el juego: glTF no lo puede imitar
  // La excepción es el vidrio de un arma (la pistola de jeringas): sin él queda un hueco
  const glass = material?.["$additive"] === "1" && /glass/i.test(name);
  if (material?.["$additive"] === "1" && !glass) continue;
  const iris = g.eye && material?.["$iris"] && readTexture(material["$iris"]);
  // BASETEXTURE: textura de color para los materiales que no la traen (los guantes de CS:GO se pintan por código)
  const vtf =
    (material?.["$basetexture"] && readTexture(material["$basetexture"])) ||
    (process.env.BASETEXTURE && vpk.read(process.env.BASETEXTURE));
  if (iris) {
    // Ojo: el iris sobre el color medio de la esclerótica. El material EyeRefract trae la esclerótica dentro del iris
    const eye = decodeVtf(iris);
    // El alfa de algunos iris (Left 4 Dead) es ruido de córnea; el de otros (pupil_x de Portal 1, Alyx) es la máscara del disco
    let transparent = 0;
    let solid = 0;
    for (let p = 3; p < eye.rgba.length; p += 4) {
      if (eye.rgba[p] < 8) transparent++;
      if (eye.rgba[p] > 248) solid++;
    }
    const pixels = eye.rgba.length / 4;
    // Máscara = hay un disco opaco y un fondo transparente; el ruido de córnea no llega a ninguno de los dos extremos
    const hasMask = transparent > pixels / 10 && solid > pixels / 10;
    const refract =
      !hasMask &&
      (material["$ambientoccltexture"] || material["$corneatexture"]);
    let white = [226, 224, 218];
    if (!refract && vtf) {
      const sclera = decodeVtf(vtf).rgba;
      const sum = [0, 0, 0];
      for (let p = 0; p < sclera.length; p += 4)
        for (let k = 0; k < 3; k++) sum[k] += sclera[p + k];
      white = sum.map((x) => Math.round(x / (sclera.length / 4)));
    }
    for (let p = 0; p < eye.rgba.length; p += 4) {
      const alpha = refract ? 1 : eye.rgba[p + 3] / 255;
      for (let k = 0; k < 3; k++)
        eye.rgba[p + k] = Math.round(
          eye.rgba[p + k] * alpha + white[k] * (1 - alpha),
        );
      eye.rgba[p + 3] = 255;
    }
    Object.assign(out, eye, { alphaMode: "OPAQUE", clamp: true });
  } else if (vtf) {
    Object.assign(out, decodeVtf(vtf));
    // La versión embarrada para Left 4 Dead 1 ya trae su color aunque declare paleta
    if (material["$gradienttexture"] && !base.endsWith("mud_l4d1"))
      paintGradient(
        out.rgba,
        decodeVtf(readTexture(material["$gradienttexture"])),
      );
    // El alfa de un material normal es una máscara de brillo, no transparencia
    const alphaTest = material["$alphatest"] === "1";
    const translucent = material["$translucent"] === "1";
    out.alphaMode = alphaTest ? "MASK" : translucent ? "BLEND" : "OPAQUE";
    // Aditivo como cristal: lo negro casi no se ve y lo claro brilla
    if (glass)
      for (let p = 0; p < out.rgba.length; p += 4)
        out.rgba[p + 3] = Math.min(
          255,
          50 + Math.max(out.rgba[p], out.rgba[p + 1], out.rgba[p + 2]),
        );
    if (out.alphaMode === "OPAQUE")
      for (let a = 3; a < out.rgba.length; a += 4) out.rgba[a] = 255;
    out.doubleSided = material["$nocull"] === "1" || alphaTest;
    // Luz propia del material (los ojos de Wheatley): la textura brilla con el tinte de SELFILLUM_TINT («r,g,b» de 0 a 1)
    if (material["$selfillum"] === "1") {
      out.doubleSided = true;
      out.emissive = (process.env.SELFILLUM_TINT ?? "1,1,1")
        .split(",")
        .map(Number);
    }
  } else {
    missing.push(name);
  }
  output_groups.push(out);
}
if (output_groups.length === 0)
  throw new Error(`${modelPath}: no se encontró ninguna malla`);

const { triangles, kilobytes } = await writeGlb(
  output,
  output_groups,
  "ValveDex source-mdl-to-glb",
  Object.keys(clipInfo).length ? { clips: clipInfo } : undefined,
  rig,
);
console.log(
  `${output}: ${output_groups.length} texturas, ${triangles} triángulos, ${kilobytes} KB` +
    (missing.length ? ` — sin textura: ${missing.join(", ")}` : ""),
);
