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

// Half-Life, primera época (GoldSrc): la HECU contra los alienígenas de Xen con los modelos y animaciones originales.
// - Black Mesa resiste: tres soldados frenan a dos vortigaunts y un alien grunt.
// - Xen se impone: el alien grunt y los vortigaunts arrasan a la HECU.

const DIR = "/models/scenes/hl";
const FRONT = -Math.PI / 2; // los modelos de GoldSrc miran hacia +x: se giran para que miren hacia +z
const UNITS = 73; // altura de un soldado en unidades del juego: escala igual para todos
const SIZE = 0.62;

type Cls = "mp5" | "shotgun" | "islave" | "agrunt";
const FILE: Record<Cls, string> = {
  mp5: "hgrunt-mp5",
  shotgun: "hgrunt-shotgun",
  islave: "islave",
  agrunt: "agrunt",
};
// Segundos por disparo y proyectil: balas, perdigones, descarga del vortigaunt y avispas del alien grunt
const GUN: Record<Cls, Gun> = {
  mp5: { rate: 0.16, color: "#ffe08a", speed: 3.8, height: 0.28 },
  shotgun: { rate: 0.9, color: "#ffd08a", speed: 3.4, size: 1.6, height: 0.28 },
  islave: { rate: 0.75, color: "#7dff9a", speed: 2.6, size: 2.2, height: 0.3 },
  agrunt: { rate: 1, color: "#ffc34a", speed: 1.7, size: 1.6, height: 0.4 },
};
// Unidades del juego que avanza cada uno en una vuelta de su carrera
const RUN: Record<Cls, number> = {
  mp5: 172,
  shotgun: 172,
  islave: 172,
  agrunt: 209,
};
// Segundos de cada muerte: [cae hacia atrás, se dobla, se desploma hacia delante]
const DEATH: Record<Cls, [number, number, number]> = {
  mp5: [1.8, 2.3, 1.58],
  shotgun: [1.8, 2.3, 1.58],
  islave: [1.75, 2, 0.75],
  agrunt: [2.4, 1.4, 1.3],
};
const HOW: Record<Death, number> = { die: 0, gut: 1, spin: 2 };

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/hl-${FILE[cls]}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
  }),
  gun: (cls) => GUN[cls],
  stride: (cls) => (RUN[cls] / UNITS) * SIZE,
  death: (cls, how) => DEATH[cls][HOW[how]],
};
type Fighter = Skirmisher<Cls>;
const fighter = (c: Fighter, duration: number) => build(c, duration, roster);

// El titular de la interfaz tapa el borde izquierdo de la mesa: las escenas se escriben en un campo de ±1 y se comprimen
// hacia el centro-derecha para que la HECU no quede detrás del texto
const P = (x: number, z: number): XZ => [x * 0.78 + 0.14, z];

const D = 16;
const die = (at: number, how: Death = "die") => ({ at, how });

// Los de la HECU se quedan en su puesto, mirando hacia donde vienen los alienígenas
const post = (cls: Cls, at: XZ, look: XZ): Fighter => ({
  cls,
  team: "red",
  from: at,
  to: at,
  move: [0, 0],
  look,
  shots: [],
});

// ---- Black Mesa resiste ----
function holds(): Scene {
  const mp5a = post("mp5", P(-0.7, 0.32), P(0.5, 0.2));
  const shotgun = post("shotgun", P(-0.55, -0.15), P(0.5, 0));
  const mp5b = post("mp5", P(-0.8, -0.5), P(0.5, -0.4));
  const islaveA: Fighter = {
    cls: "islave",
    team: "blu",
    from: P(0.95, 0.5),
    to: P(0.1, 0.38),
    move: [0.4, 2.8],
    look: mp5a.to,
    shots: [],
    dies: die(4.2, "gut"),
  };
  const agrunt: Fighter = {
    cls: "agrunt",
    team: "blu",
    from: P(0.95, -0.08),
    to: P(0.45, -0.05),
    move: [0.3, 2.4],
    look: shotgun.to,
    shots: [],
    dies: die(9.4),
  };
  const islaveB: Fighter = {
    cls: "islave",
    team: "blu",
    from: P(0.95, -0.5),
    to: P(0.5, -0.45),
    move: [0.5, 2.6],
    look: mp5b.to,
    shots: [],
    dies: die(6.8, "spin"),
  };
  mp5b.dies = die(8.4, "gut");
  mp5a.shots = [{ from: 2.2, to: 4.2, at: where(islaveA) }];
  shotgun.shots = [{ from: 2.4, to: 9.4, at: agrunt.to }];
  mp5b.shots = [{ from: 3, to: 6.8, at: islaveB.to }];
  islaveA.shots = [{ from: 2.9, to: 4.2, at: mp5a.to }];
  agrunt.shots = [{ from: 2.6, to: 9.4, at: shotgun.to }];
  islaveB.shots = [{ from: 3, to: 6.8, at: mp5b.to }];
  mp5a.shots.push({ from: 4.6, to: 9.4, at: agrunt.to });
  return {
    name: "Half-Life: Black Mesa resiste",
    game: "half-life",
    duration: D,
    stage: 0,
    actors: [mp5a, shotgun, mp5b, islaveA, agrunt, islaveB].map((c) =>
      fighter(c, D),
    ),
  };
}

// ---- Xen se impone ----
function falls(): Scene {
  const mp5a = post("mp5", P(-0.7, 0.32), P(0.5, 0.2));
  const shotgun = post("shotgun", P(-0.55, -0.15), P(0.5, 0));
  const mp5b = post("mp5", P(-0.8, -0.5), P(0.5, -0.4));
  const agrunt: Fighter = {
    cls: "agrunt",
    team: "blu",
    from: P(0.95, 0.1),
    to: P(0.35, 0.12),
    move: [0.3, 2.6],
    look: shotgun.to,
    shots: [],
  };
  const islaveA: Fighter = {
    cls: "islave",
    team: "blu",
    from: P(0.95, 0.55),
    to: P(0.3, 0.45),
    move: [0.5, 2.7],
    look: mp5a.to,
    shots: [],
    dies: die(5.6),
  };
  const islaveB: Fighter = {
    cls: "islave",
    team: "blu",
    from: P(0.95, -0.55),
    to: P(0.3, -0.48),
    move: [0.6, 2.8],
    look: mp5b.to,
    shots: [],
  };
  mp5a.dies = die(6.2, "spin");
  shotgun.dies = die(8.6, "gut");
  mp5b.dies = die(11.4);
  mp5a.shots = [
    { from: 2.4, to: 5.6, at: where(islaveA) },
    { from: 5.7, to: 6.2, at: agrunt.to },
  ];
  shotgun.shots = [{ from: 2.6, to: 8.6, at: agrunt.to }];
  mp5b.shots = [{ from: 3, to: 11.4, at: islaveB.to }];
  agrunt.shots = [{ from: 2.8, to: D, at: shotgun.to }];
  islaveA.shots = [{ from: 3, to: 5.6, at: mp5a.to }];
  islaveB.shots = [{ from: 3.2, to: D, at: mp5b.to }];
  return {
    name: "Half-Life: Xen se impone",
    game: "half-life",
    duration: D,
    stage: 1,
    actors: [mp5a, shotgun, mp5b, agrunt, islaveA, islaveB].map((c) =>
      fighter(c, D),
    ),
  };
}

export const hlScenes: Scene[] = [holds(), falls()];
