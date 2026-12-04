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

// Counter-Strike 1.6, Condition Zero y Deleted Scenes (GoldSrc), con los modelos y animaciones originales de cada juego:
// - «Los CT frenan la entrada»: dos CT aguantan y abaten a tres terroristas que cargan.
// - «Los T se imponen»: tres terroristas acaban con los dos CT.
// Cada juego usa sus propios modelos (Condition Zero tiene los suyos, más detallados; Deleted Scenes reutiliza los de 1.6).
// Las muertes son las del modelo: caer hacia atrás, doblarse por un disparo en el estómago o recibir uno en la cabeza.

const DIR = "/models/scenes/cs";
const FRONT = -Math.PI / 2; // los modelos de GoldSrc miran hacia +x: se giran para que miren hacia +z
const UNITS = 72; // altura de un jugador en unidades del juego: escala igual para todos
const SIZE = 0.62;
// Una vuelta de la carrera (37 fotogramas a 60 por segundo, a unas 250 unidades por segundo) avanza unas 154 unidades
const STRIDE = (154 / UNITS) * SIZE;
// Duración en segundos de cada muerte (death1, gutshot y head)
const DEATH = { die: 1.2, gut: 1.8, spin: 1.9 } as const;

export type Cls = "ct1" | "ct2" | "t1" | "t2";
export type Kit = Record<Cls, { model: string; weapon: string; gun: Gun }>;

const RIFLE: Gun = { rate: 0.13, color: "#ffe2a0", speed: 3.6, height: 0.3 };
const SMG: Gun = { rate: 0.1, color: "#ffe2a0", speed: 3.6, height: 0.3 };
const SHOTGUN: Gun = { rate: 0.9, color: "#ffd27a", speed: 3.2, height: 0.3 };

const KITS: Record<string, Kit> = {
  // Counter-Strike 1.6: Urban y GIGN contra Phoenix y Leet
  cs16: {
    ct1: { model: "cs16-urban", weapon: "m4a1", gun: RIFLE },
    ct2: { model: "cs16-gign", weapon: "mp5", gun: SMG },
    t1: { model: "cs16-terror", weapon: "ak47", gun: RIFLE },
    t2: { model: "cs16-leet", weapon: "m3", gun: SHOTGUN },
  },
  // Condition Zero: SAS y GSG-9 contra Guerrilla y Arctic
  cz: {
    ct1: { model: "cz-sas", weapon: "sg552", gun: RIFLE },
    ct2: { model: "cz-gsg9", weapon: "m4a1", gun: RIFLE },
    t1: { model: "cz-guerilla", weapon: "ak47", gun: RIFLE },
    t2: { model: "cz-arctic", weapon: "galil", gun: RIFLE },
  },
  // Deleted Scenes: los modelos de 1.6 con otras armas
  ds: {
    ct1: { model: "cs16-gign", weapon: "aug", gun: RIFLE },
    ct2: { model: "cs16-urban", weapon: "mp5", gun: SMG },
    t1: { model: "cs16-leet", weapon: "ak47", gun: RIFLE },
    t2: { model: "cs16-terror", weapon: "m3", gun: SHOTGUN },
  },
};

const rosterOf = (kit: Kit): Roster<Cls> => ({
  model: (cls): Model => ({
    url: `${DIR}/${kit[cls].model}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    weapon: `${DIR}/csg-w-${kit[cls].weapon}.glb`,
  }),
  gun: (cls) => kit[cls].gun,
  stride: () => STRIDE,
  death: (_, how) => DEATH[how],
});

type Fighter = Skirmisher<Cls>;

// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];
const D = 15;
const die = (at: number, how: Death = "die") => ({ at, how });

// Un jugador que se queda en su puesto mirando hacia donde vienen los enemigos
const post = (cls: Cls, team: Fighter["team"], at: XZ, look: XZ): Fighter => ({
  cls,
  team,
  from: at,
  to: at,
  move: [0, 0],
  look,
  shots: [],
});

// Un jugador que corre desde un borde hasta su posición
const rush = (
  cls: Cls,
  team: Fighter["team"],
  from: XZ,
  to: XZ,
  move: [number, number],
  look: XZ,
  dies?: Fighter["dies"],
): Fighter => ({ cls, team, from, to, move, look, shots: [], dies });

export function makeScenes(
  roster: Roster<Cls>,
  game: string,
  label: string,
): Scene[] {
  const scene = (name: string, actors: Fighter[]): Scene => ({
    name: `${label}: ${name}`,
    game,
    duration: D,
    stage: 0,
    actors: actors.map((c) => build(c, D, roster)),
  });

  // ---- Los CT frenan la entrada ----
  const hold = (): Scene => {
    const a = post("ct1", "red", P(-0.8, -0.3), P(0.5, 0.1));
    const b = post("ct2", "red", P(-0.7, 0.35), P(0.5, 0.1));
    const x = rush(
      "t1",
      "blu",
      P(0.95, -0.4),
      P(0.3, -0.3),
      [0.4, 2.2],
      a.to,
      die(4.6),
    );
    const y = rush(
      "t2",
      "blu",
      P(0.95, 0.1),
      P(0.4, 0.05),
      [0.6, 2.4],
      b.to,
      die(8, "gut"),
    );
    const z = rush(
      "t1",
      "blu",
      P(0.95, 0.55),
      P(0.5, 0.45),
      [1, 2.8],
      b.to,
      die(11.4, "spin"),
    );
    a.shots = [
      { from: 2.6, to: 4.6, at: where(x) },
      { from: 9, to: 11.4, at: where(z) },
    ];
    b.shots = [
      { from: 3, to: 8, at: where(y) },
      { from: 8.4, to: 9, at: where(z) },
    ];
    x.shots = [{ from: 2.8, to: 4.6, at: a.to }];
    y.shots = [{ from: 3, to: 8, at: b.to }];
    z.shots = [{ from: 3.6, to: 11.4, at: b.to }];
    return scene("los CT frenan la entrada", [a, b, x, y, z]);
  };

  // ---- Los T se imponen ----
  const overrun = (): Scene => {
    const a = post("ct1", "red", P(-0.8, -0.25), P(0.5, 0));
    const b = post("ct2", "red", P(-0.65, 0.4), P(0.5, 0.1));
    const x = rush("t1", "blu", P(0.95, -0.45), P(0.2, -0.3), [0.3, 2.4], a.to);
    const y = rush(
      "t2",
      "blu",
      P(0.95, 0),
      P(0.35, 0.05),
      [0.6, 2.6],
      b.to,
      die(7.2),
    );
    const z = rush("t1", "blu", P(0.95, 0.5), P(0.3, 0.4), [0.9, 2.8], b.to);
    a.dies = die(6, "gut");
    b.dies = die(10.4, "spin");
    a.shots = [{ from: 2.4, to: 6, at: where(x) }];
    b.shots = [{ from: 2.8, to: 7.2, at: where(y) }];
    x.shots = [{ from: 2.2, to: 14, at: a.to }];
    y.shots = [{ from: 3, to: 7.2, at: b.to }];
    z.shots = [{ from: 3.2, to: 10.4, at: b.to }];
    return scene("los T se imponen", [a, b, x, y, z]);
  };

  return [hold(), overrun()];
}

export const csgScenes: Scene[] = [
  ...makeScenes(rosterOf(KITS.cs16), "counter-strike", "Counter-Strike 1.6"),
  ...makeScenes(
    rosterOf(KITS.cz),
    "counter-strike-condition-zero",
    "Condition Zero",
  ),
  ...makeScenes(
    rosterOf(KITS.ds),
    "counter-strike-condition-zero-deleted-scenes",
    "Deleted Scenes",
  ),
];
