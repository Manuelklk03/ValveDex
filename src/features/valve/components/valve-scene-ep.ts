import type { Model } from "./valve-sagas-action";
import type { Scene } from "./valve-scenes";
import {
  fighter as build,
  where,
  type Death,
  type Fighter as Skirmisher,
  type Gun,
  type Roster,
  type XZ,
} from "./valve-skirmish";

// Half-Life 2, época de los episodios (Source), con los modelos y animaciones originales:
// - Episode One, «Alyx y Dog resisten»: Alyx y Dog frenan a tres soldados del Combine en la Ciudadela.
// - Episode One, «Dog lanza escombros»: Dog arrasa a cuatro soldados lanzándoles trozos de pared, con Alyx de apoyo.
// - Episode Two, «las hormigas león frenan al Hunter»: cuatro hormigas león cargan contra dos Hunters en White Forest.
// - Episode Two, «los Hunters se imponen»: dos Hunters acaban con tres hormigas león a flechazos.
// Como en el juego, ninguno muere con animación: caen como muñecos. Alyx y los soldados reutilizan los modelos de Half-Life 2.

const DIR = "/models/scenes/hl2";
const FRONT = -Math.PI / 2; // los modelos de Source miran hacia +x: se giran para que miren hacia +z
const UNITS = 72; // altura de un humano en unidades del juego: escala igual para todos
const SIZE = 0.62;

type Cls = "alyx" | "soldier" | "dog" | "hunter" | "antlion";
const HUMAN: Cls[] = ["alyx", "soldier"];
// Segundos por disparo y proyectil (el de la hormiga león no se usa: ataca cuerpo a cuerpo)
const GUN: Record<Cls, Gun> = {
  alyx: { rate: 0.18, color: "#ffe08a", speed: 3.8, height: 0.26 },
  soldier: { rate: 0.14, color: "#9ad8ff", speed: 3.8, height: 0.28 },
  dog: { rate: 1.3, color: "#9a9fa8", speed: 2.8, size: 3.2, height: 0.4 },
  hunter: { rate: 0.12, color: "#7fe0ff", speed: 4.4, size: 1.3, height: 0.45 },
  antlion: { rate: 1, color: "#a0d060", speed: 3, size: 0.01, height: 0.2 },
};
// Unidades del juego que avanza una vuelta de la carrera (estimada: la animación no trae el desplazamiento)
const STRIDE: Record<Cls, number> = {
  alyx: 190,
  soldier: 190,
  dog: 230,
  hunter: 240,
  antlion: 260,
};

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/hl2-${cls}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    ...(HUMAN.includes(cls) && { weapon: `${DIR}/hl2-w-smg1.glb` }),
  }),
  gun: (cls) => GUN[cls],
  stride: (cls) => (STRIDE[cls] / UNITS) * SIZE,
  death: () => 1,
  ragdoll: true,
};
type Fighter = Skirmisher<Cls>;
const fighter = (c: Fighter, duration: number) => build(c, duration, roster);

// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];
const D = 16;
const die = (at: number, how: Death = "die") => ({ at, how });

// Un combatiente que se queda en su puesto mirando hacia donde vienen los enemigos
const post = (cls: Cls, at: XZ, look: XZ): Fighter => ({
  cls,
  team: "red",
  from: at,
  to: at,
  move: [0, 0],
  look,
  shots: [],
});

// Un enemigo que avanza desde el borde derecho hasta su posición
const advance = (
  cls: Cls,
  from: XZ,
  to: XZ,
  move: [number, number],
  look: XZ,
  dies?: Fighter["dies"],
): Fighter => ({ cls, team: "blu", from, to, move, look, shots: [], dies });

const scene = (
  name: string,
  game: string,
  stage: number,
  actors: Fighter[],
): Scene => ({
  name,
  game,
  duration: D,
  stage,
  actors: actors.map((c) => fighter(c, D)),
});

const EP1 = "half-life-2-episode-one";
const EP2 = "half-life-2-episode-two";

// ---- Episode One: Alyx y Dog resisten ----
function citadelHolds(): Scene {
  const alyx = post("alyx", P(-0.8, 0.3), P(0.5, 0.2));
  const dog: Fighter = {
    cls: "dog",
    team: "red",
    from: P(-0.85, -0.35),
    to: P(0.05, -0.2),
    move: [1.6, 3.4],
    look: P(0.6, -0.2),
    shots: [],
    melee: true,
  };
  const a = advance(
    "soldier",
    P(0.95, 0.45),
    P(0.3, 0.32),
    [0.4, 2.6],
    alyx.to,
    die(4.4),
  );
  const b = advance(
    "soldier",
    P(0.95, -0.15),
    P(0.45, -0.18),
    [0.3, 2.4],
    dog.to,
    die(7, "gut"),
  );
  const c = advance(
    "soldier",
    P(0.95, -0.55),
    P(0.5, -0.5),
    [0.6, 2.8],
    alyx.to,
    die(10.2),
  );
  alyx.shots = [
    { from: 2.4, to: 4.4, at: a.to },
    { from: 4.8, to: 10.2, at: c.to },
  ];
  dog.shots = [{ from: 4.6, to: 7, at: where(b) }];
  a.shots = [{ from: 2.8, to: 4.4, at: alyx.to }];
  b.shots = [{ from: 2.6, to: 7, at: where(dog) }];
  c.shots = [{ from: 3.4, to: 10.2, at: alyx.to }];
  return scene("Episode One: Alyx y Dog resisten", EP1, 0, [
    alyx,
    dog,
    a,
    b,
    c,
  ]);
}

// ---- Episode One: Dog lanza escombros ----
function dogThrows(): Scene {
  const dog = post("dog", P(-0.75, 0), P(0.6, 0));
  const alyx = post("alyx", P(-0.85, 0.5), P(0.6, 0.3));
  const a = advance(
    "soldier",
    P(0.95, 0.5),
    P(0.35, 0.4),
    [0.4, 2.6],
    dog.to,
    die(5.2),
  );
  const b = advance(
    "soldier",
    P(0.95, 0.1),
    P(0.4, 0.05),
    [0.6, 2.8],
    dog.to,
    die(8, "gut"),
  );
  const c = advance(
    "soldier",
    P(0.95, -0.3),
    P(0.45, -0.28),
    [0.8, 3],
    dog.to,
    die(10.6),
  );
  const d = advance(
    "soldier",
    P(0.95, -0.6),
    P(0.5, -0.55),
    [1, 3.2],
    alyx.to,
    die(13, "gut"),
  );
  dog.shots = [
    { from: 3, to: 5.2, at: a.to },
    { from: 5.6, to: 8, at: b.to },
    { from: 8.2, to: 10.6, at: c.to },
    { from: 10.9, to: 13, at: d.to },
  ];
  alyx.shots = [{ from: 3.4, to: 13, at: b.to }];
  for (const s of [a, b, c, d]) s.shots = [{ from: 3.2, to: 13, at: dog.to }];
  return scene("Episode One: Dog lanza escombros", EP1, 1, [
    dog,
    alyx,
    a,
    b,
    c,
    d,
  ]);
}

// ---- Episode Two: las hormigas león frenan al Hunter ----
function antlionsHold(): Scene {
  const hunterA = advance(
    "hunter",
    P(0.95, 0.35),
    P(0.55, 0.3),
    [0.2, 1.8],
    P(-0.5, 0.2),
    die(8.4),
  );
  const hunterB = advance(
    "hunter",
    P(0.95, -0.35),
    P(0.6, -0.3),
    [0.4, 2],
    P(-0.5, -0.2),
    die(12.2, "gut"),
  );
  const charge = (
    z: number,
    start: number,
    dies?: Fighter["dies"],
  ): Fighter => ({
    cls: "antlion",
    team: "red",
    from: P(-0.95, z),
    to: P(0.35, z * 0.8),
    move: [start, start + 2.6],
    look: P(0.6, z * 0.8),
    shots: [],
    melee: true,
    dies,
  });
  const a1 = charge(0.45, 1.2, die(4.2));
  const a2 = charge(0.15, 1.6);
  const a3 = charge(-0.2, 2, die(6.4, "gut"));
  const a4 = charge(-0.5, 2.4);
  a1.shots = [];
  a2.shots = [{ from: 4.2, to: 8.4, at: where(hunterA) }];
  a4.shots = [{ from: 5, to: 12.2, at: where(hunterB) }];
  a3.shots = [{ from: 4.6, to: 6.4, at: where(hunterB) }];
  hunterA.shots = [
    { from: 2.8, to: 4.2, at: where(a1) },
    { from: 4.4, to: 8.4, at: where(a2) },
  ];
  hunterB.shots = [
    { from: 3.4, to: 6.4, at: where(a3) },
    { from: 6.6, to: 12.2, at: where(a4) },
  ];
  return scene("Episode Two: las hormigas león frenan al Hunter", EP2, 0, [
    hunterA,
    hunterB,
    a1,
    a2,
    a3,
    a4,
  ]);
}

// ---- Episode Two: los Hunters se imponen ----
function huntersWin(): Scene {
  const hunterA = advance(
    "hunter",
    P(0.95, 0.3),
    P(0.5, 0.25),
    [0.2, 1.8],
    P(-0.5, 0.2),
  );
  const hunterB = advance(
    "hunter",
    P(0.95, -0.3),
    P(0.55, -0.25),
    [0.4, 2],
    P(-0.5, -0.2),
  );
  const charge = (
    z: number,
    start: number,
    dies: Fighter["dies"],
  ): Fighter => ({
    cls: "antlion",
    team: "red",
    from: P(-0.95, z),
    to: P(0.2, z * 0.8),
    move: [start, start + 3],
    look: P(0.6, z * 0.8),
    shots: [],
    melee: true,
    dies,
  });
  const a1 = charge(0.4, 1.2, die(5));
  const a2 = charge(0, 1.8, die(8.6, "gut"));
  const a3 = charge(-0.45, 2.4, die(12));
  hunterA.shots = [
    { from: 2.8, to: 5, at: where(a1) },
    { from: 5.4, to: 8.6, at: where(a2) },
  ];
  hunterB.shots = [{ from: 3.6, to: 12, at: where(a3) }];
  return scene("Episode Two: los Hunters se imponen", EP2, 1, [
    hunterA,
    hunterB,
    a1,
    a2,
    a3,
  ]);
}

export const epScenes: Scene[] = [
  citadelHolds(),
  dogThrows(),
  antlionsHold(),
  huntersWin(),
];
