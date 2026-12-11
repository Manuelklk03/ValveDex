import type { Model } from "./valve-sagas-action";
import type { Scene } from "./valve-scenes";
import { makeScenes, type Cls, type Kit } from "./valve-scene-csg";
import type { Gun, Roster } from "./valve-skirmish";

// Counter-Strike: Global Offensive: los mismos dos enfrentamientos con los modelos «legacy» del juego (Source 1).
// Los modelos vienen tumbados en su pose de referencia y se ponen de pie con las animaciones que incluyen (animset_ct y
// animset_t). El juego no anima la muerte (usa muñecos de trapo): la caída cruza del apuntar a la pose de cabeza muerta.

const DIR = "/models/scenes/csgo";
const FRONT = -Math.PI / 2; // los modelos de Source miran hacia +x: se giran para que miren hacia +z
const UNITS = 72; // altura de un jugador en unidades del juego
const SIZE = 0.62;
// La carrera dura 0,53 s y el jugador avanza a unas 250 unidades por segundo: unas 133 por vuelta
const STRIDE = (133 / UNITS) * SIZE;
const DEATH = { die: 1, gut: 1, spin: 1 } as const;

const RIFLE: Gun = { rate: 0.13, color: "#ffe2a0", speed: 3.6, height: 0.3 };

const KIT: Kit = {
  ct1: { model: "ctm-sas", weapon: "rif-m4a1", gun: RIFLE },
  ct2: { model: "ctm-gsg9", weapon: "rif-m4a1", gun: RIFLE },
  t1: { model: "tm-phoenix", weapon: "rif-ak47", gun: RIFLE },
  t2: { model: "tm-leet-varianta", weapon: "rif-ak47", gun: RIFLE },
};

const roster: Roster<Cls> = {
  model: (cls): Model => ({
    url: `${DIR}/csgo-${KIT[cls].model}.glb`,
    size: SIZE,
    units: UNITS,
    yaw: FRONT,
    weapon: `${DIR}/csgo-w-${KIT[cls].weapon}.glb`,
  }),
  gun: (cls) => KIT[cls].gun,
  stride: () => STRIDE,
  death: (_, how) => DEATH[how],
};

export const csgoScenes: Scene[] = makeScenes(
  roster,
  "counter-strike-global-offensive",
  "Global Offensive",
);
