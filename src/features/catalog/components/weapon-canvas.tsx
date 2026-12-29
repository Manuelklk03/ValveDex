"use client";

import { Center, OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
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
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  Sphere,
  Vector3,
  type Group,
  type Sprite,
  type Texture,
} from "three";

type WeaponCanvasProps = {
  model: string;
  // Material del modelo que se pinta
  material: string;
  // Textura de la skin; sin ella, la de serie
  skin?: string;
  // Imagen del llavero que cuelga del arma
  keychain?: string;
  // Punto del arma donde va el StatTrak
  anchor: [number, number, number] | null;
  stattrak: boolean;
  label: string;
  // Lo que se ve si el modelo no carga o no hay WebGL
  fallback: ReactNode;
};

// Contador como el del juego, dibujado en un lienzo
function counterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#101010";
  g.fillRect(0, 0, 256, 96);
  g.strokeStyle = "#555";
  g.lineWidth = 8;
  g.strokeRect(0, 0, 256, 96);
  g.fillStyle = "#ff8a1f";
  g.textAlign = "center";
  g.font = "700 22px monospace";
  g.fillText("StatTrak™", 128, 32);
  g.font = "700 46px monospace";
  g.fillText("001337", 128, 78);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function Keychain({ src, at }: { src: string; at: [number, number, number] }) {
  const texture = useTexture(src, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
  });
  const sprite = useRef<Sprite>(null);
  const image = texture.image as HTMLImageElement;
  const height = 7;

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
  model,
  material,
  skin,
  keychain,
  anchor,
  stattrak,
}: Omit<WeaponCanvasProps, "label" | "fallback">) {
  const { scene } = useGLTF(model);
  // Cada visor pinta su copia: la de la caché se queda como viene
  const own = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((node) => {
      if (node instanceof Mesh) node.material = node.material.clone();
    });
    return copy;
  }, [scene]);
  const paint = useTexture(skin ?? "/models/skins/blank.webp", (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.flipY = false;
  });
  const original = useRef(new Map<MeshStandardMaterial, Texture | null>());

  useEffect(() => {
    own.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const target = node.material as MeshStandardMaterial;
      if (target.name !== material) return;
      if (!original.current.has(target))
        original.current.set(target, target.map);
      target.map = skin ? paint : (original.current.get(target) ?? null);
      target.needsUpdate = true;
    });
  }, [own, material, skin, paint]);

  const counter = useMemo(() => counterTexture(), []);
  useEffect(() => () => counter.dispose(), [counter]);

  // Encuadre: el arma entera cabe en cualquier ángulo
  const radius = useMemo(
    () =>
      new Box3().setFromObject(own).getBoundingSphere(new Sphere()).radius || 1,
    [own],
  );
  const scale = 1.35 / radius;
  // El contador y el llavero, a escala del arma: en una pistola no pueden medir como en un fusil
  const fit = Math.min(1, radius / 20);
  const group = useRef<Group>(null);
  const spot = anchor ?? new Box3().setFromObject(own).getCenter(new Vector3());
  const [x, y, z] = Array.isArray(spot) ? spot : spot.toArray();

  return (
    <group scale={scale}>
      <Center>
        <group ref={group}>
          <primitive object={own} />
          {stattrak && (
            <mesh
              position={[x + 0.45, y, z]}
              rotation={[0, Math.PI / 2, 0]}
              scale={fit}
            >
              <boxGeometry args={[4.6, 1.75, 0.35]} />
              <meshBasicMaterial map={counter} toneMapped={false} />
            </mesh>
          )}
          {keychain && (
            <Suspense fallback={null}>
              <group
                position={[x + 0.4, y - 1.4 * fit, z + 3 * fit]}
                scale={fit}
              >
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
  ...weapon
}: WeaponCanvasProps) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);

  // Teclado: las flechas giran la cámara alrededor del arma
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const orbit = controls.current;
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
      style={{ width: "100%", height: "100%", touchAction: "none" }}
    >
      <Failed fallback={fallback}>
        {/* El llavero se mueve solo; sin él, el lienzo solo se repinta al girar */}
        <Canvas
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
          <OrbitControls
            ref={controls}
            makeDefault
            enablePan={false}
            minDistance={2}
            maxDistance={9}
          />
        </Canvas>
      </Failed>
    </div>
  );
}
