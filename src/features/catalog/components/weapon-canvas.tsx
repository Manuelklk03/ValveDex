"use client";

import { Center, OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import {
  Canvas,
  useFrame,
  type RootState,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  Box3,
  CanvasTexture,
  Euler,
  Group,
  Matrix4,
  Mesh,
  Object3D,
  Raycaster,
  Vector2,
  MeshStandardMaterial,
  SRGBColorSpace,
  Sphere,
  Vector3,
  type Sprite,
} from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { csMounts } from "@/data/cs-mounts";
import { cs2Mounts } from "@/data/cs2-mounts";
import { useLegacyMesh, useWeaponPaint, type Wear } from "./use-weapon-paint";

// Una pegatina puesta: su imagen, la pieza del arma y dónde (en coordenadas de la escena)
export type Sticker = {
  src: string;
  mesh: Mesh;
  position: Vector3;
  rotation: Euler;
};

// Lado de la pegatina con el arma ya encuadrada
const STICKER = 0.24;

// Orienta la pegatina contra la cara que se ha tocado
function stick(mesh: Mesh, point: Vector3, normal: Vector3) {
  const facing = normal.clone().transformDirection(mesh.matrixWorld);
  const helper = new Object3D();
  helper.position.copy(point);
  helper.lookAt(point.clone().add(facing));
  return { mesh, position: point.clone(), rotation: helper.rotation.clone() };
}

function Decal({ sticker }: { sticker: Sticker }) {
  const texture = useTexture(sticker.src, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
  });
  const geometry = useMemo(
    () =>
      new DecalGeometry(
        sticker.mesh,
        sticker.position,
        sticker.rotation,
        new Vector3(STICKER, STICKER, STICKER),
      ),
    [sticker],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={texture}
        transparent
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
      />
    </mesh>
  );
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

// Lo que el juego dibuja sobre cada pieza: el número del StatTrak o el nombre de la etiqueta
function textTexture(text: string, width: number, ink: string, paper: string) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 64;
  const g = canvas.getContext("2d")!;
  g.fillStyle = paper;
  g.fillRect(0, 0, width, 64);
  g.fillStyle = ink;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 44px monospace";
  g.fillText(text, width / 2, 35, width - 16);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Las dos piezas del juego y el hueco donde va el texto de cada una (en sus propias coordenadas)
const PARTS = {
  stattrack: {
    model: "/models/skins/parts/stattrack.glb",
    position: [0.24, 0.2, 0],
    size: [1.6, 0.4],
    turn: Math.PI / 2,
    ink: "#ff8a1f",
    paper: "#101010",
  },
  stattrak2: {
    model: "/models/cs2/stattrak.glb",
    position: [0, 0.16, -0.21],
    size: [1.55, 0.4],
    turn: Math.PI,
    ink: "#ff8a1f",
    paper: "#101010",
  },
  nametag2: {
    model: "/models/cs2/nametag.glb",
    position: [0, 0, -0.04],
    size: [2.6, 0.3],
    turn: Math.PI,
    ink: "#1b1f24",
    paper: "#c9ced6",
  },
  uid: {
    model: "/models/skins/parts/uid.glb",
    position: [0.04, 0.05, 0],
    size: [2.6, 0.3],
    turn: Math.PI / 2,
    ink: "#1b1f24",
    paper: "#c9ced6",
  },
} as const;

function Part({
  kind,
  matrix,
  text,
}: {
  kind: keyof typeof PARTS;
  matrix: number[];
  text: string;
}) {
  const { model, position, size, turn, ink, paper } = PARTS[kind];
  const { scene } = useGLTF(model);
  const own = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((node) => {
      // Los caracteres del juego son un atlas que pinta su motor: se sustituyen por el texto
      if (
        node instanceof Mesh &&
        /^(stat_digit|uid_charset)/.test(
          (node.material as MeshStandardMaterial).name,
        )
      )
        node.visible = false;
    });
    return copy;
  }, [scene]);
  const texture = useMemo(
    () => textTexture(text, Math.round((64 * size[0]) / size[1]), ink, paper),
    [text, size, ink, paper],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  const transform = useMemo(() => new Matrix4().fromArray(matrix), [matrix]);

  return (
    <group matrix={transform} matrixAutoUpdate={false}>
      <primitive object={own} />
      <mesh position={[...position]} rotation={[0, turn, 0]}>
        <planeGeometry args={[...size]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Keychain({ src, at }: { src: string; at: [number, number, number] }) {
  const texture = useTexture(src, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
  });
  const sprite = useRef<Sprite>(null);
  const image = texture.image as HTMLImageElement;
  // Como en el juego, un colgante pequeño: más grande tapa el StatTrak
  const height = 4;

  // Se balancea colgando de su anilla
  useFrame(({ clock }) => {
    if (sprite.current)
      sprite.current.material.rotation =
        Math.sin(clock.elapsedTime * 2.2) * 0.16;
  });

  return (
    <group position={at}>
      <mesh>
        <torusGeometry args={[0.55, 0.13, 8, 24]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.3} />
      </mesh>
      <sprite
        ref={sprite}
        center={[0.5, 1]}
        position={[0, -0.25, 0]}
        scale={[(height * image.width) / image.height, height, 1]}
      >
        <spriteMaterial map={texture} />
      </sprite>
    </group>
  );
}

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
}: Omit<WeaponCanvasProps, "label" | "fallback" | "stickers">) {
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

  function handleClick(event: ThreeEvent<MouseEvent>) {
    // Si se ha arrastrado, era para girar
    if (!sticker || event.delta > 6 || !event.face) return;
    event.stopPropagation();
    const mesh = event.object as Mesh;
    if (!mesh.userData.weapon) return;
    onStick({ src: sticker, ...stick(mesh, event.point, event.face.normal) });
  }
  useWeaponPaint(own, material, skin, wear);
  useLegacyMesh(own, skin);

  // Encuadre: el arma entera cabe en cualquier ángulo
  const radius = useMemo(
    () =>
      new Box3().setFromObject(own).getBoundingSphere(new Sphere()).radius || 1,
    [own],
  );
  const scale = 1.35 / radius;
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
          <primitive object={own} onClick={handleClick} />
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
          ...stick(hit.object as Mesh, hit.point, hit.face.normal),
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
            <Weapon {...weapon} />
          </Suspense>
          {stickers.map((placed, index) => (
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
