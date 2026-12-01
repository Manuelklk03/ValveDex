import type { Model } from "./valve-sagas-action";
import type { Actor, Pose } from "./valve-scenes";

// Piezas comunes de las escaramuzas de Team Fortress (Classic y 2): un combatiente corre de un punto a otro, dispara a un
// blanco que puede moverse y muere con la animación de su modelo. Cada juego aporta su «reparto» (modelos, armas, zancada y
// duración de las muertes) y el guion de cada escena.

export type XZ = [number, number];
export type Team = "red" | "blu";
export type Death = "die" | "gut" | "spin";
export type Aim = XZ | ((u: number) => XZ);

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const seg = (u: number, a: number, b: number) =>
  clamp((u - a) / (b - a));
export const mix = (a: XZ, b: XZ, t: number): XZ => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
export const dist = (a: XZ, b: XZ) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const face = (from: XZ, to: XZ) =>
  Math.atan2(to[0] - from[0], to[1] - from[1]);
export const at = (aim: Aim, u: number): XZ =>
  typeof aim === "function" ? aim(u) : aim;

// Al final de la escena todo se encoge poco a poco para que el cambio no sea un salto
export const fadeAt = (u: number, duration: number) => {
  const f = 1 - seg(u, duration - 1.6, duration - 0.2);
  return f < 1 ? Math.max(0.001, f) : 1;
};

export type Gun = {
  // Segundos por disparo
  rate: number;
  color: string;
  speed: number;
  size?: number;
  height: number;
};

export type Roster<C extends string> = {
  model: (cls: C, team: Team) => Model;
  gun: (cls: C) => Gun;
  // Unidades de la escena que avanza una vuelta completa de la carrera: los pies siguen al suelo
  stride: (cls: C) => number;
  // Segundos que dura cada muerte
  death: (cls: C, how: Death) => number;
  // Los NPC de Source no mueren con animación: su «deathpose» es una pose de un fotograma y el motor los derriba como un
  // muñeco (de espaldas con «die», hacia delante con «gut»)
  ragdoll?: boolean;
};

export type Fighter<C extends string> = {
  cls: C;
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
  f: NonNullable<Fighter<string>["dies"]>,
  seconds: number,
  u: number,
  scale: number,
  ragdoll: boolean,
): Pose {
  const t = u - f.at;
  let [x, z] = here;
  if (f.push) {
    const len = dist(f.push, here) || 1;
    const shove = 0.3 * Math.sin(seg(t, 0, seconds) * (Math.PI / 2));
    x += ((here[0] - f.push[0]) / len) * shove;
    z += ((here[1] - f.push[1]) / len) * shove;
  }
  if (ragdoll) {
    const topple = Math.sin(seg(t, 0, 0.55) * (Math.PI / 2));
    return {
      x,
      z,
      yaw,
      clip: f.how,
      phase: seg(t, 0, 0.9),
      blend: { clip: "aim", phase: 0, weight: 1 - seg(t, 0, 0.2) },
      ...(f.how === "gut"
        ? { fall: topple }
        : { pitch: -topple * (Math.PI / 2) }),
      scale,
    };
  }
  return {
    x,
    z,
    yaw,
    clip: f.how,
    phase: seg(t, 0, seconds),
    blend: { clip: "aim", phase: 0, weight: 1 - seg(t, 0, 0.12) },
    scale,
  };
}

export function fighter<C extends string>(
  c: Fighter<C>,
  duration: number,
  roster: Roster<C>,
): Actor {
  const gun = roster.gun(c.cls);
  const leg = dist(c.from, c.to);
  const stride = roster.stride(c.cls);
  return {
    model: roster.model(c.cls, c.team),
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
      const scale = fadeAt(u, duration);
      if (c.dies && u >= c.dies.at)
        return deathPose(
          here,
          face(here, c.look),
          c.dies,
          roster.death(c.cls, c.dies.how),
          u,
          scale,
          !!roster.ragdoll,
        );
      if (u > c.move[0] && u < c.move[1])
        return {
          x: here[0],
          z: here[1],
          yaw: face(c.from, c.to),
          clip: "run",
          phase: (leg * k) / stride,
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
export const where =
  <C extends string>(c: Fighter<C>) =>
  (u: number) =>
    mix(c.from, c.to, seg(u, c.move[0], c.move[1]));
