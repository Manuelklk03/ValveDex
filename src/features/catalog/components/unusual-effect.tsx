"use client";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import { AdditiveBlending, NormalBlending, type Sprite } from "three";

// Recreación de tres efectos inusuales con las texturas del juego; el movimiento es propio, no el del sistema de
// partículas original
const EFFECTS = {
  flame: {
    count: 30,
    color: ["#ffb347", "#ff6a1a", "#e8380d"],
    additive: true,
  },
  ray: { count: 11, color: ["#ffe9a3", "#ffc94d"], additive: true },
  heart: { count: 7, color: ["#ff5c8a", "#ff86ab"], additive: false },
};

export type UnusualKind = keyof typeof EFFECTS;

// Posición, tamaño, giro y opacidad de la partícula `i` en el segundo `time`
function place(kind: UnusualKind, i: number, time: number, sprite: Sprite) {
  const { count } = EFFECTS[kind];
  // Reparto irregular pero fijo entre partículas
  const phase = (i * 0.618) % 1;
  const turn = (i / count) * Math.PI * 2;
  if (kind === "flame") {
    const life = (time * 0.9 + phase) % 1;
    const radius = 0.6 * (1 - life * 0.6);
    sprite.position.set(
      Math.cos(i * 1.7) * radius,
      0.35 + life * 0.85,
      Math.sin(i * 1.7) * radius,
    );
    sprite.scale.setScalar(0.75 * (1 - life) + 0.18);
    sprite.material.opacity = 1 - life;
  } else if (kind === "ray") {
    // La punta de la textura está en su centro: los rayos salen del sombrero y giran despacio
    sprite.position.set(0, 0.15, 0);
    sprite.scale.set(1.5, 2.5 + phase, 1);
    sprite.material.rotation = turn + time * 0.25;
    sprite.material.opacity = 0.35 + 0.3 * Math.sin(time * 2 + i * 1.7);
  } else {
    const angle = turn + time * 1.3;
    sprite.position.set(
      Math.cos(angle) * 1.05,
      0.6 + Math.sin(time * 2.2 + i) * 0.12,
      Math.sin(angle) * 1.05,
    );
    sprite.scale.setScalar(0.24);
    sprite.material.opacity = 1;
  }
}

export function UnusualEffect({ kind }: { kind: UnusualKind }) {
  const map = useTexture(`/models/tf2/effects/${kind}.webp`);
  const sprites = useRef<(Sprite | null)[]>([]);
  const { count, color, additive } = EFFECTS[kind];
  // Con «reducir movimiento» el efecto se ve parado en un instante
  const [still] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useFrame(({ clock }) =>
    sprites.current.forEach(
      (sprite, i) =>
        sprite && place(kind, i, still ? 1 : clock.elapsedTime, sprite),
    ),
  );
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
