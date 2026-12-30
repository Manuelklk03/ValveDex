"use client";

import { OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo } from "react";
import {
  Box3,
  Mesh,
  type MeshStandardMaterial,
  SRGBColorSpace,
  Sphere,
} from "three";
import { UnusualEffect, type UnusualKind } from "./unusual-effect";

type CosmeticsCanvasProps = {
  model: string;
  // Material teñible del modelo y su textura con la pintura elegida
  textures: [material: string, url: string][];
  // Efecto inusual encendido, si hay
  effect?: UnusualKind;
};

function Hat({ model, textures, effect }: CosmeticsCanvasProps) {
  const { scene } = useGLTF(model);
  const maps = useTexture(textures.map(([, url]) => url));
  // En un visor vertical (móvil) se encoge para que no se corte por los lados
  const narrow = useThree(({ size }) => Math.min(1, size.width / size.height));
  // Copia con materiales propios, para no pintar la que guarda la caché
  const copy = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((node) => {
      if (node instanceof Mesh) node.material = node.material.clone();
    });
    return clone;
  }, [scene]);
  const placed = useMemo(() => {
    const sphere = new Box3()
      .setFromObject(copy)
      .getBoundingSphere(new Sphere());
    const scale = 1 / (sphere.radius || 1);
    return { scale, position: sphere.center.multiplyScalar(-scale) };
  }, [copy]);

  // Los materiales copiados son nuestros: se liberan al cambiar de sombrero
  useEffect(
    () => () =>
      copy.traverse((node) => {
        if (node instanceof Mesh)
          (node.material as MeshStandardMaterial).dispose();
      }),
    [copy],
  );

  useEffect(() => {
    copy.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const material = node.material as MeshStandardMaterial;
      const found = textures.findIndex(([name]) => name === material.name);
      if (found < 0) return;
      const map = maps[found];
      // Las texturas de glTF no se voltean
      map.flipY = false;
      map.colorSpace = SRGBColorSpace;
      map.needsUpdate = true;
      material.map = map;
      material.needsUpdate = true;
    });
  }, [copy, maps, textures]);

  return (
    <group scale={narrow}>
      <group scale={placed.scale} position={placed.position}>
        <primitive object={copy} />
      </group>
      {effect && (
        <Suspense fallback={null}>
          <UnusualEffect key={effect} kind={effect} />
        </Suspense>
      )}
    </group>
  );
}

export default function CosmeticsCanvas(props: CosmeticsCanvasProps) {
  return (
    <Canvas camera={{ position: [3, 1, 2], fov: 32 }} dpr={[1, 2]}>
      <hemisphereLight args={["#ffffff", "#555555", 2.4]} />
      <directionalLight position={[4, 5, 3]} intensity={1.8} />
      <OrbitControls enablePan={false} minDistance={2} maxDistance={6} />
      <Suspense fallback={null}>
        <Hat key={props.model} {...props} />
      </Suspense>
    </Canvas>
  );
}
