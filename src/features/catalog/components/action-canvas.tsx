"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo } from "react";
import { AnimationMixer, Box3, SkinnedMesh, Sphere } from "three";
import { Follower, useCopy } from "./inspect-canvas";

type ActionCanvasProps = {
  model: string;
  // Arma que sigue los huesos de las manos
  weapon?: string;
  clip: string;
};

function Actor({ model, weapon, clip }: ActionCanvasProps) {
  const { copy, animations } = useCopy(model);
  const mixer = useMemo(() => new AnimationMixer(copy), [copy]);
  // Encuadre con la pose de reposo, medida con los huesos puestos
  const placed = useMemo(() => {
    const idle = animations.find((found) => found.name === "idle");
    const pose = new AnimationMixer(copy);
    if (idle) pose.clipAction(idle).play();
    pose.update(0);
    copy.updateMatrixWorld(true);
    const box = new Box3();
    copy.traverse((node) => {
      if (!(node instanceof SkinnedMesh)) return;
      node.computeBoundingBox();
      box.union(node.boundingBox!.clone().applyMatrix4(node.matrixWorld));
    });
    const sphere = box.getBoundingSphere(new Sphere());
    const scale = 1 / (sphere.radius || 1);
    return { scale, position: sphere.center.multiplyScalar(-scale) };
  }, [copy, animations]);

  useEffect(() => {
    const animation = animations.find((found) => found.name === clip);
    if (!animation) return;
    mixer.stopAllAction();
    mixer.clipAction(animation).reset().play();
  }, [mixer, animations, clip]);

  // Al cerrar o cambiar de modelo el mezclador suelta lo que retiene
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(copy);
    },
    [mixer, copy],
  );

  useFrame((_, delta) => mixer.update(delta));

  return (
    <group scale={placed.scale} position={placed.position}>
      <primitive object={copy} />
      {weapon && (
        <Suspense fallback={null}>
          <Follower url={weapon} driver={copy} />
        </Suspense>
      )}
    </group>
  );
}

export default function ActionCanvas(props: ActionCanvasProps) {
  return (
    <Canvas camera={{ position: [3.6, 0.6, 2.2], fov: 32 }} dpr={[1, 2]}>
      <hemisphereLight args={["#ffffff", "#444444", 2.4]} />
      <directionalLight position={[4, 5, 3]} intensity={1.8} />
      <OrbitControls enablePan={false} minDistance={2} maxDistance={7} />
      <Suspense fallback={null}>
        <Actor key={props.model} {...props} />
      </Suspense>
    </Canvas>
  );
}
