"use client";

import { OrbitControls, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import {
  AnimationMixer,
  Box3,
  Mesh,
  type Group,
  type MeshStandardMaterial,
  type Object3D,
  SkinnedMesh,
  Sphere,
  SRGBColorSpace,
  type Texture,
} from "three";
import {
  heldMatrix,
  morphBox,
  morphClips,
} from "@/features/catalog/morph-clips";
import { Follower, useCopy } from "./inspect-canvas";
import { UnusualEffect, type UnusualKind } from "./unusual-effect";

type ActionCanvasProps = {
  model: string;
  // Arma que sigue los huesos de las manos
  weapon?: string;
  clip: string;
  // Texturas que sustituyen a las del modelo, por nombre de material (el equipo BLU)
  textures?: [material: string, url: string][];
  effect?: UnusualKind;
  // Acerca el modelo cuando el encuadre de todas las animaciones lo deja pequeño
  zoom?: number;
  paused?: boolean;
  // Giro pedido con botones o teclado, en radianes
  turn?: number;
};

const none: [string, string][] = [];

// GoldSrc no tiene esqueleto en el .glb: el arma se pone donde cada fotograma deja la mano
function Held({ url, driver }: { url: string; driver: Object3D }) {
  const { copy } = useCopy(url);
  const group = useRef<Group>(null);
  useFrame(() => {
    const matrix = heldMatrix(driver);
    if (matrix) group.current?.matrix.fromArray(matrix);
  });
  return (
    <group ref={group} matrixAutoUpdate={false}>
      <primitive object={copy} />
    </group>
  );
}

function Actor({
  model,
  weapon,
  clip,
  textures = none,
  effect,
  zoom = 1,
  paused,
  turn = 0,
}: ActionCanvasProps) {
  const { copy, animations: skeletal } = useCopy(model);
  const animations = useMemo(
    () => (skeletal.length ? skeletal : morphClips(copy)),
    [copy, skeletal],
  );
  const mixer = useMemo(() => new AnimationMixer(copy), [copy]);
  const maps = useTexture(textures.map(([, url]) => url));
  // En un visor vertical (móvil) se encoge para que no se corte por los lados
  const narrow = useThree(({ size }) => Math.min(1, size.width / size.height));

  useEffect(() => {
    copy.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const material = node.material as MeshStandardMaterial;
      // La textura de serie se guarda para poder volver a ella
      const own = (material.userData.own ??= material.map) as Texture;
      const found = textures.findIndex(([name]) => name === material.name);
      const map = found < 0 ? own : maps[found];
      if (found >= 0) {
        // Las texturas de glTF no se voltean
        map.flipY = false;
        map.colorSpace = SRGBColorSpace;
        map.wrapS = own.wrapS;
        map.wrapT = own.wrapT;
        map.needsUpdate = true;
      }
      material.map = map;
    });
  }, [copy, maps, textures]);
  // Encuadre que sirve para todas las animaciones, con los huesos puestos: una Witch sentada se levanta al correr
  const placed = useMemo(() => {
    const box = new Box3();
    const pose = new AnimationMixer(copy);
    for (const animation of animations) {
      pose.stopAllAction();
      pose.clipAction(animation).play();
      for (const moment of [0, 0.25, 0.5, 0.75]) {
        pose.setTime(animation.duration * moment);
        copy.updateMatrixWorld(true);
        copy.traverse((node) => {
          if (!(node instanceof Mesh)) return;
          // Con huesos se mide la pose actual; con morfado (GoldSrc), todas las horneadas
          if (!(node instanceof SkinnedMesh))
            return void box.union(
              morphBox(node).applyMatrix4(node.matrixWorld),
            );
          node.computeBoundingBox();
          box.union(node.boundingBox!.clone().applyMatrix4(node.matrixWorld));
        });
      }
    }
    pose.stopAllAction();
    pose.uncacheRoot(copy);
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

  useFrame((_, delta) => mixer.update(paused ? 0 : delta));

  return (
    <group scale={narrow} rotation-y={turn}>
      <group scale={zoom}>
        <group scale={placed.scale} position={placed.position}>
          <primitive object={copy} />
          {weapon && (
            <Suspense fallback={null}>
              {skeletal.length ? (
                <Follower url={weapon} driver={copy} fixedClip />
              ) : (
                <Held url={weapon} driver={copy} />
              )}
            </Suspense>
          )}
        </group>
      </group>
      {effect && (
        <Suspense fallback={null}>
          <UnusualEffect key={effect} kind={effect} />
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
