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

// Half-Life 2, segunda época (Source): la Resistencia contra el Combine en la Ciudad 17, con los modelos y animaciones
// originales. Como en el juego, los NPC no mueren con animación: caen como muñecos.
// - La Resistencia aguanta: Barney, Alyx y un rebelde frenan a dos policías y un soldado del Combine.
// - El Combine se impone: el soldado y los policías acaban con Barney y dos rebeldes.

const DIR = "/models/scenes/hl2";
const FRONT = -Math.PI / 2; // los modelos de Source miran hacia +x: se giran para que miren hacia +z
const UNITS = 72; // altura de un humano en unidades del juego: escala igual para todos
const SIZE = 0.62;

type Cls = "soldier" | "police" | "barney" | "alyx" | "rebel";
const WEAPON: Record<Cls, string> = {
  soldier: "smg1",
  police: "smg1",
  barney: "smg1",
  alyx: "smg1",
  rebel: "shotgun",
};
// Segundos por disparo y proyectil
const GUN: Record<Cls, Gun> = {
  soldier: { rate: 0.14, color: "#9ad8ff", speed: 3.8, height: 0.28 },
  police: { rate: 0.2, color: "#9ad8ff", speed: 3.6, height: 0.28 },
  barney: { rate: 0.16, color: "#ffe08a", speed: 3.8, height: 0.28 },
  alyx: { rate: 0.18, color: "#ffe08a", speed: 3.8, height: 0.26 },
  rebel: { rate: 0.9, color: "#ffd08a", speed: 3.4, size: 1.6, height: 0.28 },
};

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/hl2-${cls}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    weapon: `${DIR}/hl2-w-${WEAPON[cls]}.glb`,
  }),
  gun: (cls) => GUN[cls],
  // Unidades del juego que avanza una vuelta de la carrera (estimada: la animación no trae el desplazamiento)
  stride: () => (190 / UNITS) * SIZE,
  death: () => 1,
  ragdoll: true,
};
type Fighter = Skirmisher<Cls>;
const fighter = (c: Fighter, duration: number) => build(c, duration, roster);

// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha para que la Resistencia no quede detrás del texto
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];

const D = 16;
const die = (at: number, how: Death = "die") => ({ at, how });

// La Resistencia se queda en su puesto, mirando hacia donde vienen los Combine
const post = (cls: Cls, at: XZ, look: XZ): Fighter => ({
  cls,
  team: "red",
  from: at,
  to: at,
  move: [0, 0],
  look,
  shots: [],
});

// ---- La Resistencia aguanta ----
function holds(): Scene {
  const barney = post("barney", P(-0.7, 0.32), P(0.5, 0.2));
  const rebel = post("rebel", P(-0.55, -0.15), P(0.5, 0));
  const alyx = post("alyx", P(-0.8, -0.5), P(0.5, -0.4));
  const policeA: Fighter = {
    cls: "police",
    team: "blu",
    from: P(0.95, 0.5),
    to: P(0.1, 0.38),
    move: [0.4, 2.8],
    look: barney.to,
    shots: [],
    dies: die(4.2),
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "blu",
    from: P(0.95, -0.08),
    to: P(0.45, -0.05),
    move: [0.3, 2.4],
    look: rebel.to,
    shots: [],
    dies: die(9.4, "gut"),
  };
  const policeB: Fighter = {
    cls: "police",
    team: "blu",
    from: P(0.95, -0.5),
    to: P(0.5, -0.45),
    move: [0.5, 2.6],
    look: alyx.to,
    shots: [],
    dies: die(6.8, "gut"),
  };
  rebel.dies = die(8.4, "gut");
  barney.shots = [
    { from: 2.2, to: 4.2, at: where(policeA) },
    { from: 4.6, to: 9.4, at: soldier.to },
  ];
  rebel.shots = [{ from: 2.4, to: 8.4, at: soldier.to }];
  alyx.shots = [{ from: 3, to: 6.8, at: policeB.to }];
  policeA.shots = [{ from: 2.9, to: 4.2, at: barney.to }];
  soldier.shots = [{ from: 2.6, to: 9.4, at: rebel.to }];
  policeB.shots = [{ from: 3, to: 6.8, at: alyx.to }];
  return {
    name: "Half-Life 2: la Resistencia aguanta",
    game: "half-life-2",
    duration: D,
    stage: 0,
    actors: [barney, rebel, alyx, policeA, soldier, policeB].map((c) =>
      fighter(c, D),
    ),
  };
}

// ---- El Combine se impone ----
function falls(): Scene {
  const barney = post("barney", P(-0.7, 0.32), P(0.5, 0.2));
  const rebelA = post("rebel", P(-0.55, -0.15), P(0.5, 0));
  const rebelB = post("rebel", P(-0.8, -0.5), P(0.5, -0.4));
  const soldier: Fighter = {
    cls: "soldier",
    team: "blu",
    from: P(0.95, 0.1),
    to: P(0.35, 0.12),
    move: [0.3, 2.6],
    look: rebelA.to,
    shots: [],
  };
  const policeA: Fighter = {
    cls: "police",
    team: "blu",
    from: P(0.95, 0.55),
    to: P(0.3, 0.45),
    move: [0.5, 2.7],
    look: barney.to,
    shots: [],
    dies: die(5.6),
  };
  const policeB: Fighter = {
    cls: "police",
    team: "blu",
    from: P(0.95, -0.55),
    to: P(0.3, -0.48),
    move: [0.6, 2.8],
    look: rebelB.to,
    shots: [],
  };
  barney.dies = die(6.2);
  rebelA.dies = die(8.6, "gut");
  rebelB.dies = die(11.4);
  barney.shots = [
    { from: 2.4, to: 5.6, at: where(policeA) },
    { from: 5.7, to: 6.2, at: soldier.to },
  ];
  rebelA.shots = [{ from: 2.6, to: 8.6, at: soldier.to }];
  rebelB.shots = [{ from: 3, to: 11.4, at: policeB.to }];
  soldier.shots = [{ from: 2.8, to: D, at: rebelA.to }];
  policeA.shots = [{ from: 3, to: 5.6, at: barney.to }];
  policeB.shots = [{ from: 3.2, to: D, at: rebelB.to }];
  return {
    name: "Half-Life 2: el Combine se impone",
    game: "half-life-2",
    duration: D,
    stage: 1,
    actors: [barney, rebelA, rebelB, soldier, policeA, policeB].map((c) =>
      fighter(c, D),
    ),
  };
}

export const hl2Scenes: Scene[] = [holds(), falls()];
