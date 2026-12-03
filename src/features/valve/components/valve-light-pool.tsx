"use client";

import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useCallback, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

// Three recompila los materiales a la vista cada vez que cambia el número de luces de la escena. Con una luz por parada,
// montar o desmontar una parada a mitad del scroll era un tirón. Por eso las paradas declaran sus luces con StopLight
// (que no iluminan por sí solas) y la escena lleva un grupo fijo de luces, LightPool, que imita en cada fotograma a las
// más cercanas: el número de luces nunca cambia y no hay nada que recompilar.
const sources = new Set<THREE.PointLight>();

// Luz de una parada: misma interfaz que `<pointLight>` (y el mismo objeto en su ref, para animar su intensidad, color o
// posición), pero invisible; la imita el grupo fijo de luces
export function StopLight({ ref, ...props }: ThreeElements["pointLight"]) {
  const attach = useCallback(
    (light: THREE.PointLight | null) => {
      if (!light) return;
      sources.add(light);
      if (typeof ref === "function") ref(light);
      else if (ref)
        (ref as MutableRefObject<THREE.PointLight | null>).current = light;
      return () => {
        sources.delete(light);
        if (typeof ref === "function") ref(null);
        else if (ref)
          (ref as MutableRefObject<THREE.PointLight | null>).current = null;
      };
    },
    [ref],
  );
  return <pointLight ref={attach} visible={false} {...props} />;
}

const POOL_SIZE = 3;

// Grupo fijo de luces que imita a las luces de parada más cercanas a la cámara (las de más alcance pesan más). Cada
// fuente conserva su hueco mientras siga entre las más cercanas, para que la luz no salte de sitio; la que se aleja se apaga
// despacio y, ya apagada, libera su hueco para otra
export function LightPool() {
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const bound = useRef<(THREE.PointLight | null)[]>(
    Array.from({ length: POOL_SIZE }, () => null),
  );
  const scratch = useRef(new THREE.Vector3());
  const rankedRef = useRef<{ light: THREE.PointLight; score: number }[]>([]);

  useFrame(({ camera }, delta) => {
    const ranked = rankedRef.current;
    ranked.length = 0;
    sources.forEach((light) => {
      light.getWorldPosition(scratch.current);
      ranked.push({
        light,
        score:
          scratch.current.distanceTo(camera.position) - light.distance * 0.5,
      });
    });
    ranked.sort((a, b) => a.score - b.score);
    const top = ranked.slice(0, POOL_SIZE);
    const slots = bound.current;
    const k = 1 - Math.exp(-10 * delta);

    // Un hueco cuya fuente ya no es de las cercanas se libera cuando se ha apagado del todo
    slots.forEach((source, i) => {
      const pool = lights.current[i];
      if (!source || !pool) return;
      const wanted = sources.has(source) && top.some((e) => e.light === source);
      if (!wanted && pool.intensity < 0.05) slots[i] = null;
    });
    // Las fuentes cercanas sin hueco ocupan uno libre, empezando apagadas y ya en su sitio
    for (const { light } of top) {
      if (slots.includes(light)) continue;
      const free = slots.indexOf(null);
      const pool = free >= 0 ? lights.current[free] : null;
      if (free < 0 || !pool) break;
      slots[free] = light;
      light.getWorldPosition(pool.position);
      pool.color.copy(light.color);
      pool.distance = light.distance;
      pool.decay = light.decay;
      pool.intensity = 0;
    }
    // Cada hueco sigue a su fuente (si todavía existe) y suaviza su intensidad
    slots.forEach((source, i) => {
      const pool = lights.current[i];
      if (!pool) return;
      if (!source) {
        pool.intensity += (0 - pool.intensity) * k;
        return;
      }
      const alive = sources.has(source);
      if (alive) {
        source.getWorldPosition(pool.position);
        pool.color.copy(source.color);
        pool.distance = source.distance;
        pool.decay = source.decay;
      }
      const wanted = alive && top.some((e) => e.light === source);
      pool.intensity += ((wanted ? source.intensity : 0) - pool.intensity) * k;
    });
  });

  return (
    <>
      {Array.from({ length: POOL_SIZE }, (_, i) => (
        <pointLight
          key={i}
          ref={(light) => {
            lights.current[i] = light;
          }}
          intensity={0}
        />
      ))}
    </>
  );
}
