import { useGLTF, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Euler,
  Vector3,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Sprite,
} from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";

// Una pegatina puesta: su imagen, la pieza del arma, dónde y de qué tamaño
export type Sticker = {
  src: string;
  mesh: Mesh;
  position: Vector3;
  rotation: Euler;
  size: number;
  // Vértice tocado: dice de qué hueso cuelga al inspeccionar
  vertex: number;
  // La silueta que sigue al puntero antes de pegarla
  ghost?: boolean;
};

export function Decal({ sticker }: { sticker: Sticker }) {
  const texture = useTexture(sticker.src, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
  });
  const geometry = useMemo(
    () =>
      new DecalGeometry(
        sticker.mesh,
        sticker.position,
        sticker.rotation,
        new Vector3().setScalar(sticker.size),
      ),
    [sticker],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={texture}
        transparent
        opacity={sticker.ghost ? 0.55 : 1}
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-4}
      />
    </mesh>
  );
}

// Las piezas que se cuelgan de un arma de Counter-Strike: StatTrak, etiqueta de nombre y llavero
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

export function Part({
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

export function Keychain({
  src,
  at,
}: {
  src: string;
  at: [number, number, number];
}) {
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
