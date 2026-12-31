"use client";

import { Center, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, type RootState, type ThreeEvent } from "@react-three/fiber";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Box3,
  Group,
  Mesh,
  Object3D,
  Raycaster,
  Vector2,
  MeshStandardMaterial,
  Sphere,
  Vector3,
} from "three";
import { csMounts } from "@/data/cs-mounts";
import { cs2Mounts } from "@/data/cs2-mounts";
import { useLegacyMesh, useWeaponPaint, type Wear } from "./use-weapon-paint";
import { Decal, Keychain, Part, type Sticker } from "./weapon-parts";

export type { Sticker };

// Lado de la pegatina con el arma ya encuadrada
const STICKER = 0.24;

// Orienta la pegatina contra la cara que se ha tocado. En CS2 se guarda en coordenadas del arma, para que
// también se vea al inspeccionar; en CS:GO, en las de la escena
function stick(
  mesh: Mesh,
  point: Vector3,
  face: { a: number; normal: Vector3 },
  local: boolean,
): Omit<Sticker, "src"> {
  const position = local ? mesh.worldToLocal(point.clone()) : point.clone();
  const facing = face.normal.clone();
  if (!local) facing.transformDirection(mesh.matrixWorld);
  const helper = new Object3D();
  helper.position.copy(position);
  helper.lookAt(position.clone().add(facing));
  return {
    mesh: local ? new Mesh(mesh.geometry) : mesh,
    position,
    rotation: helper.rotation.clone(),
    size: local ? STICKER / mesh.getWorldScale(new Vector3()).x : STICKER,
    vertex: face.a,
  };
}

type WeaponCanvasProps = {
  // Counter-Strike 2: sus modelos, sus piezas y sus puntos de anclaje
  cs2?: boolean;
  model: string;
  // Material del modelo que se pinta
  material: string;
  // Textura de la skin; sin ella, la de serie
  skin?: string;
  wear?: Wear;
  // Imagen del llavero que cuelga del arma
  keychain?: string;
  // Nombre del arma: dice dónde van el StatTrak y la etiqueta
  weapon: string;
  stattrak: boolean;
  nametag: string;
  stickers: Sticker[];
  // Imagen de la pegatina elegida: al tocar el arma se pega ahí
  sticker?: string;
  onStick: (sticker: Sticker) => void;
  label: string;
  // Lo que se ve si el modelo no carga o no hay WebGL
  fallback: ReactNode;
};

function Weapon({
  cs2,
  model,
  material,
  skin,
  wear,
  keychain,
  weapon,
  stattrak,
  nametag,
  sticker,
  onStick,
  onHover,
  stickers,
}: Omit<WeaponCanvasProps, "label" | "fallback"> & {
  onHover: (ghost?: Sticker) => void;
}) {
  const { scene } = useGLTF(model);
  // Cada visor pinta su copia: la de la caché se queda como viene
  const own = useMemo(() => {
    let copy: Object3D = scene.clone(true);
    if (cs2) {
      // Los de CS2 son los de la inspección, con esqueleto: aquí el arma va quieta, en su pose de origen
      const still = new Group();
      scene.traverse((node) => {
        if (node instanceof Mesh)
          still.add(new Mesh(node.geometry, node.material));
      });
      copy = still;
    }
    copy.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      node.material = node.material.clone();
      node.userData.weapon = true;
    });
    return copy;
  }, [scene, cs2]);
  // Los materiales copiados son de este visor: se liberan al quitarlo
  useEffect(
    () => () =>
      own.traverse((node) => {
        if (node instanceof Mesh)
          (node.material as MeshStandardMaterial).dispose();
      }),
    [own],
  );

  // Con una pegatina elegida, su silueta va donde apunta el ratón (arrastrando se gira: se esconde)
  function handleMove(event: ThreeEvent<PointerEvent>) {
    if (!sticker) return;
    event.stopPropagation();
    const mesh = event.object as Mesh;
    if (event.buttons || !event.face || !mesh.userData.weapon) return onHover();
    onHover({
      src: sticker,
      ghost: true,
      ...stick(mesh, event.point, event.face, !!cs2),
    });
  }

  function handleClick(event: ThreeEvent<MouseEvent>) {
    // Si se ha arrastrado, era para girar
    if (!sticker || event.delta > 6 || !event.face) return;
    event.stopPropagation();
    const mesh = event.object as Mesh;
    if (!mesh.userData.weapon) return;
    onStick({ src: sticker, ...stick(mesh, event.point, event.face, !!cs2) });
  }
  useWeaponPaint(own, material, skin, wear);
  useLegacyMesh(own, skin);

  // Encuadre: el arma entera cabe en cualquier ángulo
  const radius = useMemo(
    () =>
      new Box3().setFromObject(own).getBoundingSphere(new Sphere()).radius || 1,
    [own],
  );
  // Los cuchillos vienen de pie: se encuadran algo más pequeños para que no se corten por arriba
  const scale = (weapon.startsWith("knife_") ? 1.15 : 1.35) / radius;
  // El contador y el llavero, a escala del arma: en una pistola no pueden medir como en un fusil
  const fit = Math.min(1, radius / 20);
  // En CS2 cada malla tiene sus puntos; los llaveros solo existen ahí
  const points = cs2 ? cs2Mounts[weapon] : undefined;
  const at = (name: string) => points?.[skin ? `${name}_legacy` : name];
  const counter = cs2 ? at("stattrak") : csMounts[weapon]?.stattrack;
  const plate = cs2 ? at("nametag") : csMounts[weapon]?.uid;
  const hang = at("keychain");

  return (
    <group scale={scale}>
      <Center>
        {/* Los de CS2 miran hacia otro lado: se giran como los de CS:GO */}
        <group rotation-y={cs2 ? -Math.PI / 2 : 0}>
          <primitive
            object={own}
            onClick={handleClick}
            onPointerMove={handleMove}
            onPointerOut={() => onHover()}
          />
          {cs2 &&
            stickers.map((placed, index) => (
              <Suspense key={index} fallback={null}>
                <Decal sticker={placed} />
              </Suspense>
            ))}
          <Suspense fallback={null}>
            {stattrak && counter && (
              <Part
                kind={cs2 ? "stattrak2" : "stattrack"}
                matrix={counter}
                text="001337"
              />
            )}
            {nametag && plate && (
              <Part
                kind={cs2 ? "nametag2" : "uid"}
                matrix={plate}
                text={nametag}
              />
            )}
          </Suspense>
          {keychain && hang && (
            <Suspense fallback={null}>
              <group position={[hang[12], hang[13], hang[14]]} scale={fit}>
                <Keychain src={keychain} at={[0, 0, 0]} />
              </group>
            </Suspense>
          )}
        </group>
      </Center>
    </group>
  );
}

class Failed extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function WeaponCanvas({
  label,
  fallback,
  stickers,
  ...weapon
}: WeaponCanvasProps) {
  const three = useRef<RootState>(null);
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const [ghost, setGhost] = useState<Sticker>();
  const shown =
    ghost && ghost.src === weapon.sticker ? [...stickers, ghost] : stickers;

  // Teclado: las flechas giran la cámara alrededor del arma
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const state = three.current;
    // Intro pega en el centro de lo que se ve: colocar sin ratón
    if (event.key === "Enter" && weapon.sticker && state) {
      event.preventDefault();
      const ray = new Raycaster();
      ray.setFromCamera(new Vector2(0, 0), state.camera);
      const hit = ray
        .intersectObjects(state.scene.children, true)
        .find((found) => found.object.userData.weapon);
      if (hit?.face)
        weapon.onStick({
          src: weapon.sticker,
          ...stick(hit.object as Mesh, hit.point, hit.face, !!weapon.cs2),
        });
      return;
    }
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
      role="application"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      // Pegando una pegatina, los clics son para colocarla
      onDoubleClick={() => !weapon.sticker && controls.current?.reset()}
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <Failed fallback={fallback}>
        {/* El llavero se mueve solo; sin él, el lienzo solo se repinta al girar */}
        <Canvas
          onCreated={(state) => {
            three.current = state;
          }}
          camera={{ fov: 30, position: [4.6, 0.3, 0.5] }}
          dpr={[1, 2]}
          frameloop={weapon.keychain ? "always" : "demand"}
        >
          <ambientLight intensity={0.9} />
          <hemisphereLight args={["#ffffff", "#4a4236", 1.1]} />
          <directionalLight position={[4, 6, 5]} intensity={2.4} />
          <directionalLight position={[-5, 2, -3]} intensity={1} />
          <directionalLight position={[0, 4, -6]} intensity={1.4} />
          <Suspense fallback={null}>
            <Weapon {...weapon} stickers={shown} onHover={setGhost} />
          </Suspense>
          {!weapon.cs2 &&
            shown.map((placed, index) => (
              <Suspense key={index} fallback={null}>
                <Decal sticker={placed} />
              </Suspense>
            ))}
          <OrbitControls
            ref={controls}
            makeDefault
            zoomToCursor
            minDistance={2}
            maxDistance={9}
          />
        </Canvas>
      </Failed>
    </div>
  );
}
