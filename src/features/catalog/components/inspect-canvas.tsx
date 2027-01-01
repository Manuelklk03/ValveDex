"use client";

import { OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type KeyboardEvent,
} from "react";
import {
  AnimationMixer,
  Bone,
  Box3,
  CanvasTexture,
  Sphere,
  LoopOnce,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Vector3,
  type Object3D,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { InspectAccessories, type Accessories } from "./inspect-accessories";
import { useLegacyMesh, useWeaponPaint, type Wear } from "./use-weapon-paint";
import { UnusualEffect, type UnusualKind } from "./unusual-effect";

type InspectCanvasProps = {
  // Efecto inusual encendido (solo al girar el arma) y los puntos del modelo donde el juego lo pone
  effect?: UnusualKind;
  anchors?: [number, number, number][];
  // El modelo que manda (CS: el arma, con su animación; TF2: los brazos) y los que siguen sus huesos
  driver: string;
  followers: string[];
  // Animación a reproducir; sin ella, el modelo se ve quieto y se puede girar
  clip?: string;
  // Skin: material del modelo que manda que se pinta
  material?: string;
  skin?: string;
  wear?: Wear;
  // CS2: piezas colgadas del arma
  accessories?: Accessories;
  // Pintura puesta en los guantes
  gloveSkin?: string;
  // Cada cambio vuelve a reproducir la inspección
  play?: number;
  // TF2: pintura de guerra del arma que sigue a los brazos (al girar va en `material` y `skin`)
  warpaint?: { model: string; material: string; skin: string };
  // Australium: el arma refleja su entorno para que se vea metálica
  shiny?: string;
};

// Copia propia de un modelo con esqueleto. La cámara va dentro de él: no se descarta nada por salirse del encuadre
// `driven`: huesos cuya matriz de mundo la pone otro modelo, y three no debe recalcularla
export function useCopy(url: string, driven?: Map<string, Bone>) {
  const { scene, animations } = useGLTF(url);
  const copy = useMemo(() => {
    const own = clone(scene);
    own.traverse((node) => {
      node.frustumCulled = false;
      if (node instanceof Bone && driven?.has(node.name)) {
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

// Como en el juego: cada hueso sigue al del modelo que manda con su mismo nombre; el resto cuelga de su padre
export function Follower({
  url,
  driver,
  environment,
  skin,
  material = "glove_*",
  fixedClip,
}: {
  url: string;
  driver: Object3D;
  environment?: Texture;
  skin?: string;
  // Material que pinta la skin
  material?: string;
  // El cargador se queda donde va en el arma: la animación del personaje lo metía dentro (AWP de Source)
  fixedClip?: boolean;
}) {
  const source = useMemo(() => {
    const bones = bonesOf(driver);
    if (fixedClip)
      for (const name of bones.keys())
        if (/_Clip$/i.test(name)) bones.delete(name);
    return bones;
  }, [driver, fixedClip]);
  const { copy } = useCopy(url, source);
  useWeaponPaint(copy, material, skin);
  useEffect(() => {
    if (environment) polish(copy, environment);
  }, [copy, environment]);
  const pairs = useMemo(
    () =>
      [...bonesOf(copy)].flatMap(([name, bone]) => {
        const from = source.get(name);
        return from ? [[bone, from] as const] : [];
      }),
    [copy, source],
  );
  useFrame(() => {
    driver.updateMatrixWorld(true);
    for (const [bone, from] of pairs) bone.matrixWorld.copy(from.matrixWorld);
  });
  return <primitive object={copy} />;
}

// Máscara del oro: solo los píxeles dorados de la textura son metal pulido (azul = metal, verde = rugosidad)
function goldMask(map: Texture) {
  const image = map.image as ImageBitmap;
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0);
  const data = g.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const gold = px[i] - px[i + 2] > 35 && px[i + 1] > px[i] * 0.55;
    px[i] = 0;
    px[i + 1] = gold ? 85 : 255;
    px[i + 2] = gold ? 255 : 0;
  }
  g.putImageData(data, 0, 0);
  const mask = new CanvasTexture(canvas);
  mask.flipY = false;
  mask.wrapS = map.wrapS;
  mask.wrapT = map.wrapT;
  return mask;
}

// Australium en el modelo cuya dirección es `shiny`: el oro refleja un entorno de estudio generado, sin descargar nada
function polish(model: Object3D, environment: Texture) {
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const material = node.material as MeshStandardMaterial;
    if (!material.map) return;
    const mask = goldMask(material.map);
    material.envMap = environment;
    material.metalnessMap = mask;
    material.roughnessMap = mask;
    material.metalness = 1;
    material.roughness = 1;
    material.needsUpdate = true;
    material.addEventListener("dispose", () => mask.dispose());
  });
}

function useStudio() {
  const gl = useThree((state) => state.gl);
  const studio = useMemo(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = generator.fromScene(room).texture;
    room.dispose();
    generator.dispose();
    return texture;
  }, [gl]);
  useEffect(() => () => studio.dispose(), [studio]);
  return studio;
}

// Las armas de TF2 vienen de canto y con el cañón hacia arriba: se tumban de perfil al girarlas
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const QUARTER = Math.PI / 2;

// Centro y radio del modelo en su pose de reposo, para encuadrarlo al girar
function frame(model: Object3D) {
  const box = new Box3();
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.geometry.computeBoundingBox();
    box.union(node.geometry.boundingBox!);
  });
  const sphere = box.getBoundingSphere(new Sphere());
  // Deja sitio para lo que cuelga del arma (la cabeza de un matabots)
  const scale = 1 / (sphere.radius || 1);
  sphere.center.applyAxisAngle(Y, QUARTER).applyAxisAngle(Z, -QUARTER);
  return { scale, position: sphere.center.multiplyScalar(-scale) };
}

function Scene({
  driver,
  followers,
  clip,
  material = "",
  skin,
  wear,
  gloveSkin,
  play = 0,
  shiny,
  effect,
  anchors,
  warpaint,
  accessories,
}: InspectCanvasProps) {
  const { copy, animations } = useCopy(driver);
  const studio = useStudio();
  useEffect(() => {
    if (shiny === driver) polish(copy, studio);
  }, [copy, studio, shiny, driver]);
  useWeaponPaint(copy, material, skin, wear);
  useLegacyMesh(copy, skin);
  const mixer = useMemo(() => new AnimationMixer(copy), [copy]);
  const played = useRef<string>(null);
  const placed = useMemo(
    () => (clip ? { scale: 1, position: undefined } : frame(copy)),
    [copy, clip],
  );

  // Los anclajes pasan por los mismos giros y escala que el modelo
  const points = useMemo(
    () =>
      placed.position &&
      anchors?.map((anchor) =>
        new Vector3(...anchor)
          .applyAxisAngle(Y, QUARTER)
          .applyAxisAngle(Z, -QUARTER)
          .multiplyScalar(placed.scale)
          .add(placed.position),
      ),
    [anchors, placed],
  );

  useEffect(() => {
    const animation = animations.find((found) => found.name === clip);
    if (!animation) return;
    const action = mixer.clipAction(animation);
    action.setLoop(LoopOnce, 1);
    // En CS hay una pose de espera; en TF2 se vuelve al primer fotograma
    const waiting = animations.find((found) => found.name === "idle");
    const rest = () => {
      action.stop();
      if (waiting) mixer.clipAction(waiting).reset().play();
      else {
        action.reset().play();
        action.paused = true;
      }
    };
    // Cambiar de brazos o de skin no repite la animación; pulsar el botón, sí
    const key = `${driver}-${clip}-${play}`;
    if (played.current !== key) {
      played.current = key;
      mixer.stopAllAction();
      action.reset().play();
    }
    mixer.addEventListener("finished", rest);
    return () => mixer.removeEventListener("finished", rest);
  }, [mixer, animations, clip, play, driver]);

  // Antes que todo lo que copia huesos (brazos y piezas): si no, van un fotograma por detrás
  useFrame((_, delta) => mixer.update(delta), -1);

  return (
    <>
      {effect && points && (
        <Suspense fallback={null}>
          <UnusualEffect key={effect} kind={effect} points={points} />
        </Suspense>
      )}
      <group scale={placed.scale} position={placed.position}>
        <group rotation-z={clip ? 0 : -QUARTER}>
          <group rotation-y={clip ? 0 : QUARTER}>
            <primitive object={copy} />
            {accessories && (
              <InspectAccessories model={copy} {...accessories} />
            )}
            {followers.map((url) => (
              <Suspense key={url} fallback={null}>
                <Follower
                  url={url}
                  driver={copy}
                  environment={url === shiny ? studio : undefined}
                  material={
                    url === warpaint?.model ? warpaint.material : undefined
                  }
                  skin={
                    url === warpaint?.model
                      ? warpaint.skin
                      : url.includes("/glove-") // de CS:GO y de CS2
                        ? gloveSkin
                        : undefined
                  }
                />
              </Suspense>
            ))}
          </group>
        </group>
      </group>
    </>
  );
}

// La vista del jugador: casi en el ojo, mirando hacia delante (+X). Como en el juego, el cuadro no se abre más que la
// pantalla: con más ángulo se ven los cortes por donde terminan los brazos
function Eye() {
  useFrame(({ camera, size }) => {
    const view = camera as PerspectiveCamera;
    const half = Math.tan((37 * Math.PI) / 180) / (size.width / size.height);
    const fov = Math.min(54, (Math.atan(half) * 360) / Math.PI);
    view.rotation.set(0, -Math.PI / 2, 0);
    // Algo más abajo y atrás que el ojo: el arma sube en el cuadro y entra casi entera
    view.position.set(-2.2, -0.9, 0);
    if (view.fov !== fov) {
      view.fov = fov;
      view.updateProjectionMatrix();
    }
  });
  return null;
}
export default function InspectCanvas(props: InspectCanvasProps) {
  const eye = Boolean(props.clip);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);

  // Teclado: las flechas giran la cámara alrededor del arma
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const orbit = controls.current;
    if (event.key === "Home") {
      event.preventDefault();
      return orbit?.reset();
    }
    const step = Math.PI / 12;
    const turn = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }[event.key];
    if (!orbit || !turn) return;
    event.preventDefault();
    orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + turn[0]);
    orbit.setPolarAngle(orbit.getPolarAngle() + turn[1]);
  }

  return (
    <div
      role={eye ? undefined : "application"}
      tabIndex={eye ? undefined : 0}
      onKeyDown={eye ? undefined : handleKeyDown}
      onDoubleClick={() => controls.current?.reset()}
      style={{ width: "100%", height: "100%" }}
    >
      {/* Cada vista tiene su cámara */}
      <Canvas
        key={eye ? "eye" : "orbit"}
        camera={
          eye
            ? { position: [-2.2, -0.9, 0], near: 0.1, far: 500 }
            : { position: [0.5, 0.3, 4.6], fov: 30 }
        }
        dpr={[1, 2]}
      >
        <hemisphereLight args={["#ffffff", "#444444", 2.4]} />
        <directionalLight position={[-1, 2, 1]} intensity={1.6} />
        <directionalLight position={[4, 6, 5]} intensity={eye ? 0 : 1.6} />
        {eye ? (
          <Eye />
        ) : (
          <OrbitControls
            ref={controls}
            makeDefault
            zoomToCursor
            minDistance={2}
            maxDistance={9}
          />
        )}
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
