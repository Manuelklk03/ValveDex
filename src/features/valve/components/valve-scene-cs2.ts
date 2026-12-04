import type { Model } from "./valve-sagas-action";
import type { Scene } from "./valve-scenes";
import { makeScenes, type Cls, type Kit } from "./valve-scene-csg";
import type { Gun, Roster } from "./valve-skirmish";

// Counter-Strike 2 (Source 2): los mismos dos enfrentamientos que en GoldSrc, con los agentes y las animaciones del juego.
// Los agentes se hornean con scripts/cs2-vmdl-to-glb.mjs: cada clip (apuntar, correr, disparar y tres muertes) son poses
// guardadas y el arma cuelga del hueso «wpn», así que sigue la mano en cada fotograma.

const DIR = "/models/scenes/cs2";
const FRONT = -Math.PI / 2; // los agentes miran hacia +x: se giran para que miren hacia +z
const UNITS = 79; // altura de un agente en unidades del juego
const SIZE = 0.62;
// La carrera dura 0,73 s y el agente corre a unas 250 unidades por segundo: avanza unas 183 por vuelta
const STRIDE = (183 / UNITS) * SIZE;
// Duración en segundos de cada muerte (pecho, estómago y hombro), medida en los clips
const DEATH = { die: 2.5, gut: 2.37, spin: 3 } as const;

const RIFLE: Gun = { rate: 0.13, color: "#ffe2a0", speed: 3.6, height: 0.3 };

const KIT: Kit = {
  ct1: { model: "cs2-ctm-sas", weapon: "rif-m4a4", gun: RIFLE },
  ct2: { model: "cs2-ctm-fbi", weapon: "rif-m4a1-silencer", gun: RIFLE },
  t1: { model: "cs2-tm-phoenix", weapon: "rif-ak47", gun: RIFLE },
  t2: { model: "cs2-tm-leet-varianta", weapon: "rif-ak47", gun: RIFLE },
};

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/${KIT[cls].model}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    weapon: `${DIR}/cs2-w-${KIT[cls].weapon}.glb`,
  }),
  gun: (cls) => KIT[cls].gun,
  stride: () => STRIDE,
  death: (_, how) => DEATH[how],
};

export const cs2Scenes: Scene[] = makeScenes(
  roster,
  "counter-strike-2",
  "Counter-Strike 2",
);
