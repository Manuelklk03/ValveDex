"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import { AdditiveBlending, NormalBlending, type Sprite, Vector3 } from "three";

// Recreación de efectos inusuales con las texturas del juego; el movimiento es propio, no el del sistema de partículas
// original. `texture` es un archivo de public/models/tf2/effects
const EFFECTS = {
  // Sombreros
  flame: {
    texture: "flame",
    count: 30,
    color: ["#ffb347", "#ff6a1a", "#e8380d"],
  },
  ray: { texture: "ray", count: 11, color: ["#ffe9a3", "#ffc94d"] },
  heart: { texture: "heart", count: 7, color: ["#ff5c8a", "#ff86ab"] },
  // Armas
  hot: {
    texture: "flame",
    count: 34,
    color: ["#ffd27a", "#ff7a1f", "#d4310b"],
  },
  isotope: {
    texture: "glow",
    count: 30,
    color: ["#7dff5a", "#2fd63a", "#c9ff8f"],
  },
  cool: {
    texture: "glow",
    count: 30,
    color: ["#bfe9ff", "#5fb8ff", "#ffffff"],
  },
  orb: { texture: "glow", count: 24, color: ["#d38bff", "#8a5bff", "#66e0ff"] },
  // Burlas
  fireworks: {
    texture: "glow",
    count: 60,
    color: ["#ff5a4e", "#ffd166", "#ffffff"],
  },
  disco: {
    texture: "glow",
    count: 18,
    color: ["#ff3fa4", "#3fd0ff", "#ffe23f", "#63ff6a"],
  },
  fountain: {
    texture: "heart",
    count: 26,
    color: ["#ff5c8a", "#ff86ab", "#ffd0dc"],
  },
};

export type UnusualKind = keyof typeof EFFECTS;

// Punto a la fracción `s` de la línea que une los anclajes del arma
function along(points: Vector3[], s: number, out: Vector3) {
  const at = s * (points.length - 1);
  const from = Math.max(0, Math.min(points.length - 2, Math.floor(at)));
  return out.lerpVectors(
    points[from],
    points[from + 1] ?? points[from],
    at - from,
  );
}

// Posición, tamaño, giro y opacidad de la partícula `i` en el segundo `time`. En las armas, `points` son los puntos
// donde el juego pone el efecto
function place(
  kind: UnusualKind,
  i: number,
  time: number,
  sprite: Sprite,
  points: Vector3[],
) {
  const { count } = EFFECTS[kind];
  // Reparto irregular pero fijo entre partículas
  const phase = (i * 0.618) % 1;
  const turn = (i / count) * Math.PI * 2;
  const { position, scale, material } = sprite;
  switch (kind) {
    case "flame": {
      const life = (time * 0.9 + phase) % 1;
      const radius = 0.6 * (1 - life * 0.6);
      position.set(
        Math.cos(i * 1.7) * radius,
        0.35 + life * 0.85,
        Math.sin(i * 1.7) * radius,
      );
      scale.setScalar(0.75 * (1 - life) + 0.18);
      material.opacity = 1 - life;
      break;
    }
    case "ray":
      // La punta de la textura está en su centro: los rayos salen del sombrero y giran despacio
      position.set(0, 0.15, 0);
      scale.set(1.5, 2.5 + phase, 1);
      material.rotation = turn + time * 0.25;
      material.opacity = 0.35 + 0.3 * Math.sin(time * 2 + i * 1.7);
      break;
    case "heart": {
      const angle = turn + time * 1.3;
      position.set(
        Math.cos(angle) * 1.05,
        0.6 + Math.sin(time * 2.2 + i) * 0.12,
        Math.sin(angle) * 1.05,
      );
      scale.setScalar(0.24);
      material.opacity = 1;
      break;
    }
    // Armas: cada partícula nace en uno de los puntos del modelo
    case "hot": {
      const life = (time * 1.1 + phase) % 1;
      position.copy(points[i % points.length]);
      position.x += Math.sin(i * 2.1 + time * 3) * 0.06 * life;
      position.y += life * 0.4;
      position.z += Math.cos(i * 1.7) * 0.08;
      scale.setScalar(0.34 * (1 - life) + 0.08);
      material.opacity = 1 - life;
      break;
    }
    case "isotope":
    case "cool": {
      const life = (time * (kind === "cool" ? 0.45 : 0.7) + phase) % 1;
      const drift = kind === "cool" ? -0.35 : 0.3;
      position.copy(points[i % points.length]);
      position.x += Math.sin(time + i) * 0.11;
      position.y += Math.sin(i * 1.3) * 0.09 + drift * life;
      position.z += Math.cos(i * 2.1) * 0.14;
      scale.setScalar(0.08 + 0.12 * Math.sin(life * Math.PI));
      material.opacity = Math.sin(life * Math.PI);
      break;
    }
    case "orb": {
      // Tres esferas que recorren los puntos del arma girando a su alrededor, cada una con su estela
      const lane = i % 3;
      const tail = Math.floor(i / 3);
      const moment = time - tail * 0.045;
      along(
        points,
        0.5 + 0.5 * Math.sin(moment * 1.2 + (lane * Math.PI * 2) / 3),
        position,
      );
      const angle = moment * 4 + lane * 2.1;
      position.y += Math.sin(angle) * 0.17;
      position.z += Math.cos(angle) * 0.17;
      scale.setScalar(0.22 * (1 - tail / 9));
      material.opacity = 1 - tail / 8;
      break;
    }
    case "fireworks": {
      // Tres cohetes que estallan por turnos sobre el personaje
      const burst = i % 3;
      const life = (time * 0.6 + burst / 3) % 1;
      const angle = i * 2.4;
      const height = Math.cos(i * 1.1);
      const reach = Math.sqrt(life) * 0.55;
      position.set(
        (burst - 1) * 0.6 +
          Math.cos(angle) * reach * (1 - Math.abs(height) * 0.5),
        0.75 + (burst % 2) * 0.2 + height * reach - life * life * 0.3,
        Math.sin(angle) * reach,
      );
      scale.setScalar(0.16 * (1 - life) + 0.03);
      // Al estallar las partículas coinciden: aparecen poco a poco para no formar un fogonazo
      material.opacity = Math.min(1, life * 6) * (1 - life);
      break;
    }
    case "disco": {
      // Dos aros de focos de colores: uno sobre la cabeza y otro en el suelo, en sentidos contrarios
      const upper = i % 2 === 0;
      const angle = turn + time * (upper ? 1.6 : -1.1);
      position.set(
        Math.cos(angle) * 0.75,
        upper ? 0.85 : -0.82,
        Math.sin(angle) * 0.75,
      );
      scale.setScalar(0.22 + 0.14 * Math.abs(Math.sin(time * 4 + i)));
      material.opacity = 0.9;
      break;
    }
    case "fountain": {
      const life = (time * 0.5 + phase) % 1;
      const radius = 0.25 + life * 0.55;
      position.set(
        Math.cos(i * 2.4) * radius,
        -0.85 + Math.sin(life * Math.PI) * 1.7,
        Math.sin(i * 2.4) * radius,
      );
      scale.setScalar(0.09 + 0.07 * phase);
      material.opacity = 1 - life * life;
      break;
    }
  }
}

export function UnusualEffect({
  kind,
  points = [],
}: {
  kind: UnusualKind;
  points?: Vector3[];
}) {
  const { texture, count, color } = EFFECTS[kind];
  const map = useTexture(`/models/tf2/effects/${texture}.webp`);
  const sprites = useRef<(Sprite | null)[]>([]);
  // Con «reducir movimiento» el efecto se ve parado en un instante
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useFrame(({ clock }) =>
    sprites.current.forEach(
      (sprite, i) =>
        sprite && place(kind, i, still ? 1 : clock.elapsedTime, sprite, points),
    ),
  );
  // Los corazones se pintan opacos; el resto suma luz
  const additive = texture !== "heart";
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <sprite
          key={`${kind}-${i}`}
          ref={(sprite) => {
            sprites.current[i] = sprite;
          }}
        >
          <spriteMaterial
            map={map}
            color={color[i % color.length]}
            blending={additive ? AdditiveBlending : NormalBlending}
            depthWrite={false}
            transparent
          />
        </sprite>
      ))}
    </>
  );
}
