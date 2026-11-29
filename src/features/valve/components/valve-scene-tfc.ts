import type { Model } from "./valve-sagas-action";
import type { Actor, Pose, Scene } from "./valve-scenes";

// Team Fortress Classic: escaramuzas entre RED y BLU con los modelos y las animaciones originales del juego (GoldSrc).
// Cada clase lleva su arma y dispara con su propia secuencia; el color de equipo es el remapeo de paleta del juego. Las
// muertes son las del modelo: caer hacia atrás, doblarse por un disparo en el estómago o salir despedido por una explosión.
// - Defensa de 2Fort: el Sniper y el Heavy de RED frenan el ataque de un Scout, un Soldier y un Demoman de BLU.
// - Asalto en Dustbowl: BLU se impone a RED con un Heavy y un Soldier.

const DIR = "/models/scenes/tfc";
const FRONT = -Math.PI / 2; // los modelos de GoldSrc miran hacia +x: se giran para que miren hacia +z
const UNITS = 73; // altura de un jugador de TFC en unidades del juego: escala igual para todas las clases
const SIZE = 0.62;
// Una vuelta completa de la marcha (run2) avanza 170,7 unidades de juego: los pies siguen al suelo
const STRIDE = (170.7 / UNITS) * SIZE;
// Duración en segundos de cada muerte (caer hacia atrás, doblarse, salir despedido)
const DEATH = { die: 1.9, gut: 1.5, spin: 0.8 } as const;
type Death = keyof typeof DEATH;

type Team = "red" | "blu";
type Cls = "soldier" | "demo" | "hvyweapon" | "sniper" | "scout" | "engineer";
const WEAPON: Record<Cls, string> = {
  soldier: "rpg",
  demo: "glauncher",
  hvyweapon: "mini",
  sniper: "sniper",
  scout: "shotgun",
  engineer: "spanner",
};
// Cadencia de cada arma (segundos por disparo) y su proyectil
const GUN: Record<
  Cls,
  { rate: number; color: string; speed: number; size?: number; height: number }
> = {
  soldier: { rate: 1, color: "#ffb04a", speed: 1.9, size: 2.6, height: 0.26 },
  demo: { rate: 1.2, color: "#8cff6a", speed: 1.5, size: 2.2, height: 0.28 },
  hvyweapon: { rate: 0.16, color: "#ffe08a", speed: 3.6, height: 0.26 },
  sniper: { rate: 1.5, color: "#ff6a52", speed: 6, size: 1.2, height: 0.24 },
  scout: { rate: 0.7, color: "#ffe2a0", speed: 3.2, height: 0.26 },
  // La llave inglesa no dispara: solo marca el ritmo de los golpes
  engineer: { rate: 0.6, color: "#ffffff", speed: 1, height: 0.2 },
};

const model = (cls: Cls, team: Team): Model => ({
  url: `${DIR}/tfc-${cls}-${team}.glb`,
  size: SIZE,
  units: UNITS,
  yaw: FRONT,
  weapon: `${DIR}/tfc-w-${WEAPON[cls]}.glb`,
});

type XZ = [number, number];
// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha para que RED no quede detrás del texto
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a));
const mix = (a: XZ, b: XZ, t: number): XZ => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const dist = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const face = (from: XZ, to: XZ) => Math.atan2(to[0] - from[0], to[1] - from[1]);

type Aim = XZ | ((u: number) => XZ);
const at = (aim: Aim, u: number): XZ =>
  typeof aim === "function" ? aim(u) : aim;

type Fighter = {
  cls: Cls;
  team: Team;
  // Corre de un punto a otro entre dos instantes y allí se queda
  from: XZ;
  to: XZ;
  move: [number, number];
  // Hacia dónde mira cuando no dispara
  look: XZ;
  // Ventanas de disparo con su blanco (fijo o que se mueve con el tiempo)
  shots: { from: number; to: number; at: Aim }[];
  // Cuerpo a cuerpo (la llave del ingeniero): golpea hacia el blanco sin lanzar proyectiles
  melee?: boolean;
  // Cuándo muere, cómo y, si lo despide una explosión, desde dónde
  dies?: { at: number; how: Death; push?: XZ };
};

// Muere con la animación del juego, fundida desde su postura anterior; si lo despide una explosión, además sale empujado
function deathPose(
  here: XZ,
  yaw: number,
  f: NonNullable<Fighter["dies"]>,
  u: number,
  scale: number,
): Pose {
  const t = u - f.at;
  let [x, z] = here;
  if (f.push) {
    const len = dist(f.push, here) || 1;
    const shove = 0.3 * Math.sin(seg(t, 0, DEATH[f.how]) * (Math.PI / 2));
    x += ((here[0] - f.push[0]) / len) * shove;
    z += ((here[1] - f.push[1]) / len) * shove;
  }
  return {
    x,
    z,
    yaw,
    clip: f.how,
    phase: seg(t, 0, DEATH[f.how]),
    blend: { clip: "aim", phase: 0, weight: 1 - seg(t, 0, 0.12) },
    scale,
  };
}

// Al final de la escena todo se encoge poco a poco para que el cambio no sea un salto
const fadeAt = (u: number, duration: number) => {
  const f = 1 - seg(u, duration - 1.6, duration - 0.2);
  return f < 1 ? Math.max(0.001, f) : 1;
};

function fighter(c: Fighter, duration: number): Actor {
  const gun = GUN[c.cls];
  const leg = dist(c.from, c.to);
  const fade = (u: number) => fadeAt(u, duration);
  return {
    model: model(c.cls, c.team),
    fire: {
      every: gun.rate,
      color: gun.color,
      speed: gun.speed,
      height: gun.height,
      ...(gun.size && { size: gun.size }),
    },
    fn: (u): Pose => {
      const k = seg(u, c.move[0], c.move[1]);
      const here = mix(c.from, c.to, k);
      const scale = fade(u);
      const heading = face(c.from, c.to);
      if (c.dies && u >= c.dies.at)
        return deathPose(here, face(here, c.look), c.dies, u, scale);
      if (u > c.move[0] && u < c.move[1])
        return {
          x: here[0],
          z: here[1],
          yaw: heading,
          clip: "run",
          phase: (leg * k) / STRIDE,
          scale,
        };
      const shot = c.shots.find((s) => u >= s.from && u < s.to);
      if (shot) {
        const target = at(shot.at, u);
        return {
          x: here[0],
          z: here[1],
          yaw: face(here, target),
          clip: "shoot",
          phase: (u - shot.from) / gun.rate,
          aim: c.melee ? null : target,
          scale,
        };
      }
      return {
        x: here[0],
        z: here[1],
        yaw: face(here, c.look),
        clip: "aim",
        phase: 0,
        scale,
      };
    },
  };
}

// Dónde está un combatiente en un instante (para que los demás le apunten mientras corre)
const where = (c: Fighter) => (u: number) =>
  mix(c.from, c.to, seg(u, c.move[0], c.move[1]));

const D = 15;

// ---- Defensa de 2Fort: RED aguanta ----
function defense(): Scene {
  const sniper: Fighter = {
    cls: "sniper",
    team: "red",
    from: P(-0.8, -0.35),
    to: P(-0.8, -0.35),
    move: [0, 0],
    look: P(0.2, 0.2),
    shots: [],
  };
  const heavy: Fighter = {
    cls: "hvyweapon",
    team: "red",
    from: P(-0.55, 0.38),
    to: P(-0.55, 0.38),
    move: [0, 0],
    look: P(0.4, 0.1),
    shots: [],
  };
  const scout: Fighter = {
    cls: "scout",
    team: "blu",
    from: P(0.9, 0.62),
    to: P(-0.05, 0.5),
    move: [0.4, 2.7],
    look: P(-0.55, 0.38),
    shots: [],
    dies: { at: 3.8, how: "die" },
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "blu",
    from: P(0.95, -0.28),
    to: P(0.5, -0.3),
    move: [0.2, 2.1],
    look: P(-0.55, 0.38),
    shots: [],
    dies: { at: 7.4, how: "gut" },
  };
  const demo: Fighter = {
    cls: "demo",
    team: "blu",
    from: P(0.95, 0.12),
    to: P(0.62, 0.16),
    move: [0.3, 1.9],
    look: P(-0.8, -0.35),
    shots: [],
    dies: { at: 9.8, how: "die" },
  };
  // Los blancos de cada uno
  sniper.shots = [
    { from: 2.2, to: 3.8, at: where(scout) },
    { from: 4.4, to: 9.8, at: demo.to },
  ];
  heavy.shots = [{ from: 2.5, to: 7.4, at: soldier.to }];
  scout.shots = [{ from: 2.8, to: 3.8, at: heavy.to }];
  soldier.shots = [{ from: 2.4, to: 7.4, at: heavy.to }];
  demo.shots = [{ from: 2.2, to: 9.8, at: sniper.to }];
  return {
    name: "Team Fortress Classic: defensa de 2Fort",
    duration: D,
    stage: 0,
    actors: [sniper, heavy, scout, soldier, demo].map((c) => fighter(c, D)),
  };
}

// ---- Asalto en Dustbowl: BLU gana ----
function assault(): Scene {
  const heavy: Fighter = {
    cls: "hvyweapon",
    team: "blu",
    from: P(0.95, -0.22),
    to: P(0.5, -0.2),
    move: [0.3, 2],
    look: P(-0.5, 0.1),
    shots: [],
    dies: { at: 9, how: "die" },
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "blu",
    from: P(0.95, 0.5),
    to: P(0.55, 0.45),
    move: [0.2, 2],
    look: P(-0.5, 0.1),
    shots: [],
  };
  const scout: Fighter = {
    cls: "scout",
    team: "red",
    from: P(-0.9, 0.62),
    to: P(0, 0.3),
    move: [0.4, 2.5],
    look: P(0.5, 0.2),
    shots: [],
    dies: { at: 4, how: "gut" },
  };
  const demo: Fighter = {
    cls: "demo",
    team: "red",
    from: P(-0.9, 0.05),
    to: P(-0.55, 0.08),
    move: [0.3, 1.8],
    look: P(0.55, 0.45),
    shots: [],
    dies: { at: 7.2, how: "spin", push: P(0.55, 0.45) },
  };
  const sniper: Fighter = {
    cls: "sniper",
    team: "red",
    from: P(-0.85, -0.42),
    to: P(-0.85, -0.42),
    move: [0, 0],
    look: P(0.4, -0.1),
    shots: [],
    dies: { at: 10.6, how: "spin", push: P(0.55, 0.45) },
  };
  heavy.shots = [{ from: 2.5, to: 4, at: where(scout) }];
  scout.shots = [{ from: 2.7, to: 4, at: soldier.to }];
  soldier.shots = [
    { from: 2.3, to: 7.2, at: demo.to },
    { from: 7.8, to: 10.6, at: sniper.to },
  ];
  demo.shots = [{ from: 2, to: 7.2, at: soldier.to }];
  sniper.shots = [
    { from: 3.2, to: 9, at: heavy.to },
    { from: 9.1, to: 10.6, at: soldier.to },
  ];
  return {
    name: "Team Fortress Classic: asalto en Dustbowl",
    duration: D,
    stage: 1,
    actors: [heavy, soldier, scout, demo, sniper].map((c) => fighter(c, D)),
  };
}

// ---- La torreta del ingeniero: o aguanta y gana RED, o cae a explosiones y gana BLU ----
function sentryActor(
  pos: XZ,
  shots: { from: number; to: number; at: Aim }[],
  gone: number | null,
  duration: number,
): Actor {
  return {
    model: {
      url: `${DIR}/tfc-sentry3-red.glb`,
      size: SIZE,
      units: UNITS,
      yaw: FRONT,
      keep: true,
    },
    fire: { every: 0.2, color: "#ffd27a", speed: 3.4, height: 0.2 },
    fn: (u): Pose => {
      const base = { x: pos[0], z: pos[1], scale: fadeAt(u, duration) };
      // Destruida: desaparece en la explosión
      if (gone !== null && u >= gone) return { ...base, yaw: 0, scale: 0 };
      const shot = shots.find((s) => u >= s.from && u < s.to);
      if (shot) {
        const target = at(shot.at, u);
        return {
          ...base,
          yaw: face(pos, target),
          clip: "shoot",
          phase: (u - shot.from) / 0.3,
          aim: target,
        };
      }
      // Sin blanco, gira buscando
      return { ...base, yaw: u * 0.9, clip: "spin", phase: u / 2.2 };
    },
  };
}

function sentryScene(holds: boolean): Scene {
  const length = 15;
  const sentryAt = P(-0.15, -0.1);
  const fall = 8;
  const engineer: Fighter = {
    cls: "engineer",
    team: "red",
    from: P(-0.55, 0.2),
    to: P(-0.55, 0.2),
    move: [0, 0],
    look: sentryAt,
    shots: [
      { from: 0.4, to: 2, at: sentryAt },
      { from: 9, to: 11, at: sentryAt },
    ],
    melee: true,
    ...(holds
      ? {}
      : { dies: { at: fall + 0.2, how: "spin" as Death, push: sentryAt } }),
  };
  const scout: Fighter = {
    cls: "scout",
    team: "blu",
    from: P(0.95, 0.35),
    to: P(0.2, 0.25),
    move: [0.4, 2.4],
    look: sentryAt,
    shots: [{ from: 2.4, to: 3.3, at: sentryAt }],
    dies: { at: 3.3, how: "gut" },
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "blu",
    from: P(0.95, -0.45),
    to: P(0.6, -0.4),
    move: [0.4, 2.2],
    look: sentryAt,
    shots: [{ from: 2.4, to: holds ? 6.2 : fall, at: sentryAt }],
    ...(holds ? { dies: { at: 6.4, how: "die" as Death } } : {}),
  };
  const demo: Fighter = {
    cls: "demo",
    team: "blu",
    from: P(0.95, 0.5),
    to: P(0.7, 0.55),
    move: [0.5, 2.3],
    look: sentryAt,
    shots: [{ from: 2.6, to: holds ? 8.5 : fall, at: sentryAt }],
    ...(holds ? { dies: { at: 8.7, how: "die" as Death } } : {}),
  };
  const sentry = sentryActor(
    sentryAt,
    [
      { from: 1.8, to: 3.3, at: where(scout) },
      { from: 3.6, to: holds ? 6.2 : fall, at: where(soldier) },
      ...(holds ? [{ from: 6.4, to: 8.7, at: where(demo) }] : []),
    ],
    holds ? null : fall,
    length,
  );
  return {
    name: holds
      ? "Team Fortress Classic: la torreta aguanta"
      : "Team Fortress Classic: la torreta cae",
    duration: length,
    stage: holds ? 0 : 1,
    actors: [
      fighter(engineer, length),
      fighter(scout, length),
      fighter(soldier, length),
      fighter(demo, length),
      sentry,
    ],
    ...(holds ? {} : { blast: { at: sentryAt, time: fall } }),
  };
}

export const tfcScenes: Scene[] = [
  defense(),
  assault(),
  sentryScene(true),
  sentryScene(false),
];
