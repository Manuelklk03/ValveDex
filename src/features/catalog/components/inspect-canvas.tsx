"use client";

import { useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  AnimationMixer,
  Bone,
  LoopOnce,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  type Object3D,
} from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { useWeaponPaint } from "./use-weapon-paint";

type InspectCanvasProps = {
  // Arma con su animación y los brazos sueltos (mangas y guantes)
  weapon: string;
  arms: string[];
  material: string;
  skin?: string;
  // Cada cambio vuelve a reproducir la inspección
  play: number;
};

// Copia propia de un modelo con esqueleto. La cámara va dentro de él: no se descarta nada por salirse del encuadre
// `driven`: la matriz de mundo de sus huesos la pone otro, y three no debe recalcularla
function useCopy(url: string, driven = false) {
  const { scene, animations } = useGLTF(url);
  const copy = useMemo(() => {
    const own = clone(scene);
    own.traverse((node) => {
      node.frustumCulled = false;
      if (driven && node instanceof Bone) {
        node.matrixAutoUpdate = false;
        node.matrixWorldAutoUpdate = false;
      }
      if (node instanceof Mesh) node.material = node.material.clone();
    });
    return own;
  }, [scene, driven]);
  useEffect(
    () => () =>
      copy.traverse((node) => {
        if (node instanceof Mesh)
          (node.material as MeshStandardMaterial).dispose();
      }),
    [copy],
  );
  return { copy, animations };
}

const bonesOf = (root: Object3D) => {
  const bones = new Map<string, Bone>();
  root.traverse((node) => {
    if (node instanceof Bone) bones.set(node.name, node);
  });
  return bones;
};

// Como en el juego: cada hueso de los brazos sigue al hueso del arma que se llama igual
function Arms({ url, weapon }: { url: string; weapon: Object3D }) {
  const { copy } = useCopy(url, true);
  const pairs = useMemo(() => {
    const source = bonesOf(weapon);
    return [...bonesOf(copy)].flatMap(([name, bone]) => {
      const from = source.get(name);
      return from ? [[bone, from] as const] : [];
    });
  }, [copy, weapon]);
  useFrame(() => {
    weapon.updateMatrixWorld(true);
    for (const [bone, from] of pairs) bone.matrixWorld.copy(from.matrixWorld);
  });
  return <primitive object={copy} />;
}

function Scene({ weapon, arms, material, skin, play }: InspectCanvasProps) {
  const { copy, animations } = useCopy(weapon);
  useWeaponPaint(copy, material, skin);
  const mixer = useMemo(() => new AnimationMixer(copy), [copy]);
  const played = useRef<number>(null);

  useEffect(() => {
    const clip = (name: string) =>
      animations.find((animation) => animation.name === name)!;
    const idle = mixer.clipAction(clip("idle"));
    const inspect = mixer.clipAction(clip("inspect"));
    inspect.setLoop(LoopOnce, 1);
    // Cambiar de brazos o de skin no repite la animación; pulsar el botón, sí
    if (played.current !== play) {
      played.current = play;
      mixer.stopAllAction();
      inspect.reset().play();
    }
    const rest = () => {
      inspect.stop();
      idle.reset().play();
    };
    mixer.addEventListener("finished", rest);
    return () => mixer.removeEventListener("finished", rest);
  }, [mixer, animations, play]);

  useFrame((_, delta) => mixer.update(delta));

  return (
    <>
      <primitive object={copy} />
      {arms.map((url) => (
        <Suspense key={url} fallback={null}>
          <Arms url={url} weapon={copy} />
        </Suspense>
      ))}
    </>
  );
}

// La vista del jugador: en el ojo, mirando hacia delante (+X), con el mismo ancho de campo en cualquier pantalla
function Eye() {
  useFrame(({ camera, size }) => {
    const view = camera as PerspectiveCamera;
    const half = Math.tan((38 * Math.PI) / 180) / (size.width / size.height);
    const fov = Math.min(75, Math.max(40, (Math.atan(half) * 360) / Math.PI));
    view.rotation.set(0, -Math.PI / 2, 0);
    if (view.fov !== fov) {
      view.fov = fov;
      view.updateProjectionMatrix();
    }
  });
  return null;
}

export default function InspectCanvas(props: InspectCanvasProps) {
  return (
    <Canvas camera={{ position: [0, 0, 0], near: 0.5, far: 500 }} dpr={[1, 2]}>
      <hemisphereLight args={["#ffffff", "#444444", 2.4]} />
      <directionalLight position={[-1, 2, 1]} intensity={1.6} />
      <Eye />
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
