import type { DossierTransition } from "@/domain/dossier-transition";
import type { DossierLook } from "./dossier-looks";

// Cómo se entra al mundo de cada juego de Half-Life:
// - Half-Life: ascensor de Black Mesa (dos hojas que se cierran).
// - Opposing Force: persiana blindada de la HECU que baja.
// - Blue Shift: compuerta de seguridad, una hoja desde arriba y otra desde abajo.
// - Decay: monitor del laboratorio que se enciende como una línea y se abre.
// - Half-Life 2: tajo diagonal de la Resistencia.
// - Episode One: destello del núcleo de la Ciudadela.
// - Episode Two: energía vortigaunt que sube desde el suelo.
// - Alyx: barrido de rejilla de la realidad virtual.
// - Portal y Portal 2: un portal se abre desde el centro.
// - Team Fortress Classic y 2: puertas de reaparición, RED y BLU.
// - Left 4 Dead y 2: la puerta de seguridad del refugio.
// - Counter-Strike: arena de Dust (1.6), camuflaje (Condition Zero), monitor del archivo (Deleted Scenes), placa de acero
//   (Source), puertas CT contra T (Global Offensive) y mirilla (Counter-Strike 2).
export const transitionByLook: Partial<
  Record<DossierLook["variant"], DossierTransition>
> = {
  "half-life": "doors",
  "opposing-force": "shutter",
  "blue-shift": "gate",
  decay: "crt",
  "half-life-2": "slash",
  "half-life-2-episode-one": "flash",
  "half-life-2-episode-two": "rise",
  "half-life-alyx": "scan",
  // Left 4 Dead: la puerta de seguridad del refugio
  "left-4-dead": "safehouse",
  "left-4-dead-2": "safehouse",
  // Team Fortress: las puertas de la sala de reaparición
  "team-fortress-classic": "respawn",
  "team-fortress-2": "respawn",
  // Portal: un portal se abre y te atraviesa
  portal: "portal",
  "portal-2": "portal",
  // Counter-Strike: cada juego entra a su manera
  "counter-strike": "dust",
  "counter-strike-condition-zero": "camo",
  "counter-strike-condition-zero-deleted-scenes": "archive",
  "counter-strike-source": "steel",
  "counter-strike-global-offensive": "versus",
  "counter-strike-2": "scope",
};
