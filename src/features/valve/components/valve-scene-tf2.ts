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

// Team Fortress 2: mercenarios de RED y BLU con sus modelos y animaciones originales. Cada clase dispara con su arma y
// muere con las animaciones del juego (un disparo a la cabeza o una puñalada por la espalda).
// - Defensa de 2Fort: el Soldier, el Heavy y el Sniper de RED frenan a un Scout, un Demoman y un Médico de BLU.
// - Asalto en Dustbowl: BLU se impone a RED.

const DIR = "/models/scenes/tf2";
const FRONT = -Math.PI / 2; // los modelos de Source miran hacia +x: se giran para que miren hacia +z
const UNITS = 75; // altura media de un mercenario en unidades del juego: escala igual para todas las clases
const SIZE = 0.62;

type Cls = "soldier" | "heavy" | "sniper" | "scout" | "demo" | "medic";
// Cada clase está horneada en un solo equipo: RED o BLU
const TEAM: Record<Cls, "red" | "blu"> = {
  soldier: "red",
  heavy: "red",
  sniper: "red",
  scout: "blu",
  demo: "blu",
  medic: "blu",
};
const WEAPON: Record<Cls, string> = {
  soldier: "rocketlauncher",
  heavy: "minigun",
  sniper: "sniperrifle",
  scout: "scattergun",
  demo: "grenadelauncher",
  medic: "syringegun",
};
// Cadencia de cada arma (segundos por disparo: lo que dura su animación de ataque) y su proyectil
const GUN: Record<Cls, Gun> = {
  soldier: {
    rate: 0.83,
    color: "#ffb04a",
    speed: 1.9,
    size: 2.6,
    height: 0.26,
  },
  heavy: { rate: 0.2, color: "#ffe08a", speed: 3.6, height: 0.28 },
  sniper: { rate: 2, color: "#ff6a52", speed: 6, size: 1.2, height: 0.26 },
  scout: { rate: 0.7, color: "#ffe2a0", speed: 3.2, height: 0.22 },
  demo: { rate: 0.67, color: "#8cff6a", speed: 1.5, size: 2.2, height: 0.26 },
  medic: { rate: 0.3, color: "#b8f0ff", speed: 3, height: 0.26 },
};
// Unidades del juego que avanza cada clase en una vuelta de su carrera (velocidad por duración del ciclo)
const RUN: Record<Cls, number> = {
  soldier: 175,
  heavy: 131,
  sniper: 189,
  scout: 330,
  demo: 176,
  medic: 202,
};
// Segundos de cada muerte, medidos en los clips horneados: [disparo a la cabeza, puñalada por la espalda]
const DEATH: Record<Cls, [number, number]> = {
  soldier: [1.17, 1.27],
  heavy: [2.37, 1.87],
  sniper: [1, 2.03],
  scout: [1.3, 1.2],
  demo: [0.6, 1.63],
  medic: [2.2, 1.17],
};

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/tf2-${cls}-${TEAM[cls]}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    weapon: `${DIR}/tf2-w-${WEAPON[cls]}.glb`,
  }),
  gun: (cls) => GUN[cls],
  stride: (cls) => (RUN[cls] / UNITS) * SIZE,
  // «spin» (salir despedido) no existe en TF2: se usa la caída por disparo
  death: (cls, how) => DEATH[cls][how === "gut" ? 1 : 0],
};
type Fighter = Skirmisher<Cls>;
const fighter = (c: Fighter, duration: number) => build(c, duration, roster);

// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha para que RED no quede detrás del texto
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];

const D = 16;
const die = (at: number, how: Death = "die") => ({ at, how });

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
    cls: "heavy",
    team: "red",
    from: P(-0.55, 0.4),
    to: P(-0.55, 0.4),
    move: [0, 0],
    look: P(0.4, 0.1),
    shots: [],
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "red",
    from: P(-0.55, 0),
    to: P(-0.55, 0),
    move: [0, 0],
    look: P(0.5, 0),
    shots: [],
  };
  const scout: Fighter = {
    cls: "scout",
    team: "blu",
    from: P(0.9, 0.62),
    to: P(-0.05, 0.5),
    move: [0.4, 2.7],
    look: heavy.to,
    shots: [],
    dies: die(3.8),
  };
  const medic: Fighter = {
    cls: "medic",
    team: "blu",
    from: P(0.95, -0.3),
    to: P(0.5, -0.32),
    move: [0.2, 2.1],
    look: soldier.to,
    shots: [],
    dies: die(7.6, "gut"),
  };
  const demo: Fighter = {
    cls: "demo",
    team: "blu",
    from: P(0.95, 0.12),
    to: P(0.62, 0.16),
    move: [0.3, 1.9],
    look: soldier.to,
    shots: [],
    dies: die(10.2),
  };
  sniper.shots = [
    { from: 2.2, to: 3.8, at: where(scout) },
    { from: 4.6, to: 10.2, at: demo.to },
  ];
  heavy.shots = [{ from: 2.5, to: 7.6, at: medic.to }];
  soldier.shots = [{ from: 2.4, to: 10.2, at: demo.to }];
  scout.shots = [{ from: 2.8, to: 3.8, at: heavy.to }];
  medic.shots = [{ from: 2.4, to: 7.6, at: heavy.to }];
  demo.shots = [{ from: 2.2, to: 10.2, at: soldier.to }];
  return {
    name: "Team Fortress 2: defensa de 2Fort",
    duration: D,
    stage: 0,
    actors: [sniper, heavy, soldier, scout, medic, demo].map((c) =>
      fighter(c, D),
    ),
  };
}

// ---- Asalto en Dustbowl: BLU gana ----
function assault(): Scene {
  const sniper: Fighter = {
    cls: "sniper",
    team: "red",
    from: P(-0.85, -0.42),
    to: P(-0.85, -0.42),
    move: [0, 0],
    look: P(0.4, -0.1),
    shots: [],
    dies: die(11, "gut"),
  };
  const heavy: Fighter = {
    cls: "heavy",
    team: "red",
    from: P(-0.55, 0.38),
    to: P(-0.55, 0.38),
    move: [0, 0],
    look: P(0.4, 0.1),
    shots: [],
    dies: die(8.4),
  };
  const soldier: Fighter = {
    cls: "soldier",
    team: "red",
    from: P(-0.9, 0.05),
    to: P(-0.5, 0.05),
    move: [0.3, 1.9],
    look: P(0.5, 0.1),
    shots: [],
    dies: die(6.6, "gut"),
  };
  const scout: Fighter = {
    cls: "scout",
    team: "blu",
    from: P(0.9, 0.62),
    to: P(0, 0.35),
    move: [0.4, 2.4],
    look: heavy.to,
    shots: [],
    dies: die(4.4, "gut"),
  };
  const demo: Fighter = {
    cls: "demo",
    team: "blu",
    from: P(0.95, -0.22),
    to: P(0.5, -0.2),
    move: [0.3, 2],
    look: soldier.to,
    shots: [],
  };
  const medic: Fighter = {
    cls: "medic",
    team: "blu",
    from: P(0.95, 0.5),
    to: P(0.55, 0.45),
    move: [0.2, 2],
    look: heavy.to,
    shots: [],
  };
  heavy.shots = [{ from: 2.5, to: 4.4, at: where(scout) }];
  scout.shots = [{ from: 2.7, to: 4.4, at: heavy.to }];
  soldier.shots = [{ from: 2.3, to: 6.6, at: demo.to }];
  demo.shots = [
    { from: 2, to: 6.6, at: soldier.to },
    { from: 7, to: 8.4, at: heavy.to },
    { from: 8.8, to: 11, at: sniper.to },
  ];
  medic.shots = [{ from: 4.6, to: 8.4, at: heavy.to }];
  sniper.shots = [{ from: 3.2, to: 11, at: demo.to }];
  return {
    name: "Team Fortress 2: asalto en Dustbowl",
    duration: D,
    stage: 1,
    actors: [sniper, heavy, soldier, scout, demo, medic].map((c) =>
      fighter(c, D),
    ),
  };
}

export const tf2Scenes: Scene[] = [defense(), assault()];
