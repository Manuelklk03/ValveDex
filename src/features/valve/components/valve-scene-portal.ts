import type { Model } from "./valve-sagas-action";
import type { Actor, Pose, Scene } from "./valve-scenes";

// Portal. Dos escenas que se alternan al azar:
// - Portal 1, cámara de pruebas de Aperture: una torreta vigila la sala desde el principio. Cuando ve a Chell empieza a
//   dispararle; ella responde con la pistola de portales (un proyectil naranja y otro azul abren un portal en cada pared),
//   los usa para escapar de la línea de tiro y vuelve por ellos.
// - Portal 2, Aperture en ruinas: Wheatley está apagado y de espaldas. Chell llega corriendo y se lo encuentra; él se
//   sobresalta, se gira hacia ella y le habla (globos de diálogo con gestos de sus animaciones originales). Chell, muda
//   como en el juego, escucha y al final abre un portal en el muro. No se reproduce ningún texto del juego.

const DIR = "/models/scenes/portal";
const FRONT = -Math.PI / 2; // los modelos de Source miran hacia +x: se giran para que miren hacia +z
const ORANGE = "#ff9a1f";
const BLUE = "#2fa1ff";
// Longitud de una zancada completa de la animación de correr, en unidades del escenario: los pies avanzan al ritmo del suelo
const STRIDE = 1.63;

type XZ = [number, number];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
const mix = (a: XZ, b: XZ, t: number): XZ => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const dist = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const face = (from: XZ, to: XZ) => Math.atan2(to[0] - from[0], to[1] - from[1]);
// Al final de la escena todo se encoge para que el cambio no sea un salto
const fin = (u: number, duration: number) =>
  Math.max(0.001, 1 - seg(u, duration - 0.9, duration - 0.1));

const chell = (file: string): Model => ({
  url: `${DIR}/${file}.glb`,
  size: 0.6,
  yaw: FRONT,
  weapon: `${DIR}/${file === "portal-chell1" ? "portal-w-gun1" : "portal-w-gun2"}.glb`,
});

// Un tramo corriendo: de un punto a otro entre dos instantes
type Leg = { t0: number; t1: number; from: XZ; to: XZ };
// Dónde está quien recorre los tramos, si está corriendo, y los metros recorridos (para sincronizar los pasos)
function walker(legs: Leg[], start: XZ, u: number) {
  let pos = start;
  let travelled = 0;
  let current: Leg | null = null;
  for (const leg of legs) {
    if (u >= leg.t1) {
      pos = leg.to;
      travelled += dist(leg.from, leg.to);
    } else if (u >= leg.t0) {
      const k = seg(u, leg.t0, leg.t1);
      pos = mix(leg.from, leg.to, k);
      travelled += dist(leg.from, leg.to) * k;
      current = leg;
      break;
    }
  }
  return { pos, running: current, phase: travelled / STRIDE };
}

// ---- Portal 1: cámara de pruebas ----
const D1 = 12.4;
const start: XZ = [-0.45, 0.75];
const orangeAt: XZ = [-0.78, 0.55];
const blueAt: XZ = [0.78, 0.7];
const turretAt: XZ = [0.45, -0.5];
const refuge: XZ = [0.1, 0.85];
const SHOT_ORANGE = 2;
const SHOT_BLUE = 3;
const OPEN_ORANGE = SHOT_ORANGE + 0.4;
const OPEN_BLUE = SHOT_BLUE + 0.7;
const CLOSE = 10.8;
// La torreta empieza a disparar cuando ve a Chell
// Punto de la sala hacia el que mira la torreta: el centro de donde se mueve Chell
const zone: XZ = [0, 0.7];
const TURRET_OPENS = 1;
const TURRET_ALERT = 1.7;
const TURRET_FIRES = 2.3;

const legs1: Leg[] = [
  // Entra por el portal naranja
  { t0: 4.1, t1: 4.5, from: start, to: orangeAt },
  // Sale por el azul, lejos de la torreta, y corre a un lado
  { t0: 4.9, t1: 5.4, from: blueAt, to: refuge },
  // Vuelve a entrar por el azul
  { t0: 6.6, t1: 7.1, from: refuge, to: blueAt },
  // Y sale por el naranja, de vuelta a su sitio
  { t0: 7.6, t1: 8, from: orangeAt, to: start },
];
// Mientras atraviesa un portal no se ve
const hidden1: [number, number][] = [
  [4.5, 4.9],
  [7.1, 7.6],
];

const chellOne: Actor = {
  model: chell("portal-chell1"),
  fire: {
    every: 0.8,
    color: ORANGE,
    colorAt: (u) => (u < SHOT_BLUE - 0.1 ? ORANGE : BLUE),
    speed: 2.2,
    height: 0.34,
    size: 3.2,
  },
  fn: (u): Pose => {
    const f = fin(u, D1);
    const w = walker(legs1, start, u);
    const [x, z] = w.pos;
    // Entrar en un portal: se encoge en los últimos instantes del tramo y reaparece creciendo en el siguiente
    const entering = legs1.find(
      (l, i) => (i === 0 || i === 2) && u >= l.t1 - 0.3 && u < l.t1,
    );
    const leaving = legs1.find(
      (l, i) => (i === 1 || i === 3) && u >= l.t0 && u < l.t0 + 0.3,
    );
    const gone = hidden1.some(([a, b]) => u >= a && u < b);
    const scale =
      (gone
        ? 0.001
        : entering
          ? Math.max(0.001, 1 - seg(u, entering.t1 - 0.3, entering.t1))
          : leaving
            ? Math.max(0.001, seg(u, leaving.t0, leaving.t0 + 0.3))
            : 1) * f;
    if (w.running)
      return {
        x,
        z,
        yaw: face(w.running.from, w.running.to),
        clip: "run",
        phase: w.phase,
        scale,
      };
    // Quieta: dispara el portal naranja y el azul y, el resto del tiempo, apunta a la torreta
    for (const [from, target] of [
      [SHOT_ORANGE, orangeAt],
      [SHOT_BLUE, blueAt],
    ] as [number, XZ][]) {
      if (u >= from && u < from + 0.8)
        return {
          x,
          z,
          yaw: face(w.pos, target),
          clip: "shoot",
          phase: (u - from) / 0.8,
          aim: target,
          scale,
        };
    }
    return { x, z, yaw: face(w.pos, turretAt), clip: "aim", phase: 0, scale };
  },
};

const turret: Actor = {
  model: {
    url: `${DIR}/portal-turret1.glb`,
    size: 0.42,
    yaw: FRONT,
    keep: true,
  },
  fire: { every: 0.3, color: "#ff3b2a", speed: 3.2, height: 0.22 },
  fn: (u): Pose => {
    const base = { x: turretAt[0], z: turretAt[1], scale: fin(u, D1) };
    // La torreta no gira: se queda mirando hacia el centro de donde se mueve Chell y solo los disparos siguen a Chell
    const yaw = face(turretAt, zone);
    const target = walker(legs1, start, u).pos;
    // Cerrada y quieta; se abre; se alerta; y dispara
    if (u < TURRET_OPENS) return { ...base, yaw, clip: "idle", phase: u * 0.5 };
    if (u < TURRET_ALERT)
      return {
        ...base,
        yaw,
        clip: "deploy",
        phase: seg(u, TURRET_OPENS, TURRET_ALERT),
      };
    if (u < TURRET_FIRES)
      return { ...base, yaw, clip: "alert", phase: (u - TURRET_ALERT) * 1.5 };
    return {
      ...base,
      yaw,
      clip: "fire",
      phase: (u - TURRET_FIRES) / 0.3,
      aim: target,
    };
  },
};

const testChamber: Scene = {
  name: "portal-camara",
  duration: D1,
  stage: 0,
  actors: [chellOne, turret],
  portals: [
    {
      at: orangeAt,
      yaw: Math.PI / 2,
      color: ORANGE,
      from: OPEN_ORANGE,
      to: CLOSE,
    },
    { at: blueAt, yaw: -Math.PI / 2, color: BLUE, from: OPEN_BLUE, to: CLOSE },
  ],
};

// ---- Portal 2: Aperture en ruinas ----
const D2 = 28;
const wheatleyAt: XZ = [0.55, -0.15];
const wheatleyY = 0.34;
const chellIn: XZ = [-0.78, 0.5];
const chellStop: XZ = [-0.1, 0.4];
const wall: XZ = [0.78, -0.7];
const legs2: Leg[] = [{ t0: 0.4, t1: 1.8, from: chellIn, to: chellStop }];
// Wheatley se da cuenta de Chell (se sobresalta) y se gira hacia ella; luego habla en tres tandas
const NOTICE = 2.2;
const TURN = [2.4, 3.2] as const;
const TALKS: [number, number][] = [
  [3.8, 8.5],
  [10, 15],
  [16.5, 21],
];
const SHOT_WALL = 22.5;

const chellTwo: Actor = {
  model: chell("portal-chell2"),
  fire: { every: 1, color: BLUE, speed: 2.2, height: 0.34, size: 3.2 },
  fn: (u): Pose => {
    const f = fin(u, D2);
    const w = walker(legs2, chellIn, u);
    const [x, z] = w.pos;
    if (w.running)
      return {
        x,
        z,
        yaw: face(w.running.from, w.running.to),
        clip: "run",
        phase: w.phase,
        scale: f,
      };
    if (u >= SHOT_WALL && u < SHOT_WALL + 0.8)
      return {
        x,
        z,
        yaw: face(w.pos, wall),
        clip: "shoot",
        phase: (u - SHOT_WALL) / 0.8,
        aim: wall,
        scale: f,
      };
    const target = u >= SHOT_WALL + 0.8 ? wall : wheatleyAt;
    return { x, z, yaw: face(w.pos, target), clip: "aim", phase: 0, scale: f };
  },
};

const wheatley: Actor = {
  model: {
    url: `${DIR}/portal-wheatley.glb`,
    size: 0.34,
    yaw: FRONT,
    keep: true,
  },
  // Ojo propio (en el juego es un sprite): dormido hasta notar a Chell y después su pupila la sigue; el giro del cuerpo ya
  // la encara, así que la pupila solo corrige lo que falta, más una mirada algo hacia abajo (ella está más baja)
  eye: {
    y: 0.17,
    z: 0.15,
    r: 0.07,
    look: (u) => {
      if (u < NOTICE) return [Number.NaN, 0];
      const left = Math.PI * (1 - seg(u, TURN[0], TURN[1]));
      const x = Math.max(-1, Math.min(1, Math.sin(left) * 1.6));
      const flick = Math.sin(u * 3.1) * 0.06;
      return [x + flick, -0.25 + Math.sin(u * 2.3) * 0.05];
    },
  },
  fn: (u): Pose => {
    const bob = wheatleyY + Math.sin(u * 1.8) * 0.02;
    // El ojo del modelo no queda justo en su +x: 0,49 rad lo encara a Chell (medido a ojo con la esfera ampliada)
    const toChell = face(wheatleyAt, chellStop) + 0.49;
    // Empieza de espaldas a ella y se gira al notarla
    const yaw = toChell + Math.PI * (1 - seg(u, TURN[0], TURN[1]));
    const base = {
      x: wheatleyAt[0],
      z: wheatleyAt[1],
      y: bob,
      yaw,
      scale: fin(u, D2),
    };
    if (u < NOTICE) return { ...base, clip: "dormant", phase: u * 0.3 };
    if (u < TURN[1])
      return { ...base, clip: "eyepop", phase: seg(u, NOTICE, TURN[1]) };
    // Mientras habla se queda de frente a Chell con el reposo frontal y asiente inclinándose hacia ella
    const talking = TALKS.find(([a, b]) => u >= a && u < b);
    const nod = talking
      ? Math.sin(seg(u, talking[0], talking[0] + 0.3) * Math.PI * 0.5) *
        (0.16 * Math.max(0, Math.sin(u * 4.2)) +
          0.08 * Math.max(0, Math.sin(u * 7.3 + 1)))
      : 0;
    return { ...base, clip: "idle", phase: u * 0.3, pitch: nod };
  },
};

const ruins: Scene = {
  name: "portal-ruinas",
  duration: D2,
  stage: 1,
  actors: [chellTwo, wheatley],
  bubbles: TALKS.map(([from, to]) => ({
    at: [wheatleyAt[0], 0.82, wheatleyAt[1]] as [number, number, number],
    from,
    to,
  })),
  portals: [
    { at: wall, yaw: -Math.PI / 2, color: BLUE, from: SHOT_WALL + 0.8, to: 26 },
  ],
};

export const portalScenes: Scene[] = [testChamber, ruins];
