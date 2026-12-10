"use client";

import { useFrame } from "@react-three/fiber";
import { Billboard, Line } from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import { Emblem } from "@/components/ui/space-parts";
import { Action } from "./valve-sagas-action";
import { SCENES, SceneAction } from "./valve-scenes";
import { Sparkles } from "./valve-props";
import { StopLight } from "./valve-light-pool";
import { MapTable } from "./valve-map-table";

// Parada 5 · Universos: una mesa-mapa vista desde arriba. Cada saga es un territorio con el suelo y el decorado de su
// temática; sus juegos son hitos con su icono de línea sobre un pedestal. Al acercar el cursor, el territorio se levanta, sus
// juegos se abren con nombre y año, el resto se apaga, el fondo se tiñe con su color y la cámara se acerca a él

export type SagaGame = {
  name: string;
  year: number;
  // Icono de línea del juego (el de su dossier); si falta se usa el emblema de la saga
  icon?: { src: string; width: number; height: number };
};
export type SagaWorldData = {
  id: string;
  slug: string;
  name: string;
  accent: string;
  emblem: string;
  // Logotipo oficial de la saga, si lo hay: el mapa lo usa en lugar del emblema
  logo?: {
    src: string;
    aspect: number;
    original: boolean;
    scale?: number;
    plate?: string;
  };
  games: SagaGame[];
  // Capturas de mapas del universo, que giran en carrusel sobre su territorio
  // game: el juego de esa captura, para que una escena pida el mapa de su época
  maps?: { name: string; src: string; game?: string }[];
};

// Hacia dónde mira la cámara cuando se acerca a un territorio: lo escribe la parada y lo lee la cámara de la escena. Las
// coordenadas son locales de la parada, igual que las de los territorios
export const mapFocus = { x: 0, z: 0, target: 0, k: 0 };

type Spot = { x: number; z: number; r: number };

// Disposición de la mesa: Half-Life en el centro de atrás (es el hub de la saga), Portal y Team Fortress a sus lados y,
// delante, Counter-Strike y Left 4 Dead. El hueco de la izquierda queda libre para el texto
const DESKTOP_SPOTS: Record<string, Spot> = {
  "half-life": { x: 0, z: -0.5, r: 3 },
  portal: { x: -13.5, z: -5.5, r: 3 },
  "team-fortress": { x: 14, z: -5.8, r: 3 },
  "counter-strike": { x: -10.5, z: 6.6, r: 3 },
  "left-4-dead": { x: 11, z: 7, r: 3 },
};
const PORTRAIT_SPOTS: Record<string, Spot> = {
  "half-life": { x: 2.4, z: -3.4, r: 1.25 },
  portal: { x: -2.6, z: -7.4, r: 1.25 },
  "team-fortress": { x: -2.6, z: 0.8, r: 1.25 },
  "counter-strike": { x: 2.6, z: 4.6, r: 1.25 },
  "left-4-dead": { x: -2.4, z: 8.4, r: 1.25 },
};
// Cada zona es un rectángulo: su tamaño sale del radio de la escena que lleva dentro
const zoneSize = (r: number): [number, number] => [r * 2.73, r * 2.4];
// Lugares libres del mapa para los universos que aún no existen
const FUTURE_PLOTS: Record<"desktop" | "portrait", Spot[]> = {
  desktop: [
    { x: 0, z: 9.2, r: 3 },
    { x: -1, z: -10.2, r: 3 },
    { x: 20.5, z: 3, r: 3 },
    { x: -20.5, z: -0.5, r: 3 },
  ],
  portrait: [{ x: 2.6, z: 11.6, r: 1.25 }],
};

// Dónde se coloca la cámara sobre la mesa: el punto al que mira (locales de la parada), su altura y lo retrasada que va
export function mapLayout(portrait: boolean) {
  return portrait
    ? {
        look: [0, 0, 1.2] as const,
        height: 34,
        back: 9,
        spots: PORTRAIT_SPOTS,
      }
    : {
        look: [-3, 0, 0] as const,
        height: 43,
        back: 15,
        spots: DESKTOP_SPOTS,
      };
}

const STAR_COUNT = 1100;

function hashN(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// Nombre corto para la placa: las sagas se abrevian para que quepa en grande
function shortName(name: string) {
  return name
    .replace("Half-Life", "HL")
    .replace("Counter-Strike", "CS")
    .replace("Team Fortress", "TF")
    .replace("Left 4 Dead", "L4D");
}

// Placa de dos líneas: el nombre en grande y el año debajo
function makeLabel(game: SagaGame, accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 112;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "rgba(8,9,12,0.94)";
    g.beginPath();
    g.roundRect(4, 4, 312, 104, 16);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = "#f3efe6";
    g.font = "bold 36px system-ui, sans-serif";
    g.textAlign = "center";
    const name = shortName(game.name);
    g.fillText(name.length > 20 ? `${name.slice(0, 19)}…` : name, 160, 54);
    g.fillStyle = accent;
    g.font = "bold 28px system-ui, sans-serif";
    g.fillText(String(game.year), 160, 92);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Rótulo del territorio, siempre visible: el nombre de la saga en mayúsculas con su color
function makeName(name: string, accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = accent;
    g.font = "bold 54px Archivo, system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,0.9)";
    g.shadowBlur = 14;
    g.fillText(name.toUpperCase(), 256, 50);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Los iconos de línea son trazos negros con transparencia: se repintan con el color de la saga
function useTinted(src: string, color: string) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);
  useEffect(() => {
    let dead = false;
    let made: THREE.CanvasTexture | null = null;
    const img = new Image();
    img.onload = () => {
      if (dead) return;
      const scale = 256 / Math.max(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const g = canvas.getContext("2d");
      if (!g) return;
      g.drawImage(img, 0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = color;
      g.fillRect(0, 0, canvas.width, canvas.height);
      made = new THREE.CanvasTexture(canvas);
      made.colorSpace = THREE.SRGBColorSpace;
      setTexture(made);
    };
    img.src = src;
    return () => {
      dead = true;
      made?.dispose();
    };
  }, [src, color]);
  return texture;
}

// Suelo de cada territorio: lo que lo distingue a primera vista (hormigón de Black Mesa, paneles blancos de Aperture, RED
// contra BLU, el refugio oscuro con cinta, la arena de Dust)
function makeGround(id: string, accent: string) {
  const S = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const g = canvas.getContext("2d");
  if (g) {
    const base: Record<string, string> = {
      "half-life": "#1d1b19",
      portal: "#d7dde4",
      "counter-strike": "#b59a68",
      "left-4-dead": "#161a14",
    };
    if (id === "team-fortress") {
      g.fillStyle = "#6e2a27";
      g.fillRect(0, 0, S / 2, S);
      g.fillStyle = "#27405e";
      g.fillRect(S / 2, 0, S / 2, S);
      g.strokeStyle = "rgba(255,255,255,0.7)";
      g.lineWidth = 6;
      g.setLineDash([22, 18]);
      g.beginPath();
      g.moveTo(S / 2, 0);
      g.lineTo(S / 2, S);
      g.stroke();
      g.setLineDash([]);
    } else {
      g.fillStyle = base[id] ?? "#1d1b19";
      g.fillRect(0, 0, S, S);
    }
    // Juntas de paneles
    g.strokeStyle =
      id === "portal" ? "rgba(90,100,115,0.45)" : "rgba(0,0,0,0.35)";
    g.lineWidth = 3;
    for (let i = 0; i <= S; i += 64) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, S);
      g.moveTo(0, i);
      g.lineTo(S, i);
      g.stroke();
    }
    // Anillo señalizado cerca del borde
    g.lineWidth = id === "half-life" || id === "left-4-dead" ? 16 : 6;
    g.strokeStyle =
      id === "left-4-dead" ? "#d8b52a" : id === "portal" ? "#9aa5b2" : accent;
    if (id === "half-life" || id === "left-4-dead") g.setLineDash([28, 28]);
    g.strokeRect(34, 34, S - 68, S - 68);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Superficie de la mesa: círculos concéntricos grabados, marcas de graduación y puntos cardinales, como un mapa de mando
// Cielo: degradado oscuro en una esfera que rodea la parada (se ve por dentro) para que no se asome el pasillo
function makeSky() {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#04050a");
    grad.addColorStop(0.45, "#0a0c15");
    grad.addColorStop(0.55, "#0e1220");
    grad.addColorStop(1, "#06070c");
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const NEBULAS: {
  pos: [number, number, number];
  scale: number;
  base: string;
}[] = [
  { pos: [-5, 2.5, -9], scale: 16, base: "#243a78" },
  { pos: [9, 0, -10], scale: 18, base: "#4a2468" },
  { pos: [2, 5, -12], scale: 14, base: "#1f4f66" },
];

// Fondo vivo: cielo, estrellas con paralaje alrededor de la mesa y tres nebulosas que toman el color del territorio activo
function Cosmos({
  glow,
  accent,
  reduced,
}: {
  glow: THREE.Texture;
  accent: string | null;
  reduced: boolean;
}) {
  const sky = useMemo(() => makeSky(), []);
  const stars = useRef<THREE.Group>(null);
  const mats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const positions = useMemo(() => {
    const arr = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i += 1) {
      const u = hashN(i * 3 + 1) * 2 - 1;
      const a = hashN(i * 3 + 2) * Math.PI * 2;
      const r = 10 + hashN(i * 3 + 3) * 6;
      const s = Math.sqrt(1 - u * u);
      arr[i * 3] = Math.cos(a) * s * r;
      arr[i * 3 + 1] = u * r;
      arr[i * 3 + 2] = Math.sin(a) * s * r;
    }
    return arr;
  }, []);
  const colors = useMemo(
    () => ({
      bases: NEBULAS.map((n) => new THREE.Color(n.base)),
      target: new THREE.Color(),
      accent: new THREE.Color(),
    }),
    [],
  );
  useEffect(() => () => sky.dispose(), [sky]);

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-(reduced ? 60 : 3) * delta);
    if (accent) colors.accent.set(accent);
    NEBULAS.forEach((_, i) => {
      const m = mats.current[i];
      if (!m) return;
      colors.target.copy(colors.bases[i]);
      if (accent) colors.target.lerp(colors.accent, 0.6);
      m.color.lerp(colors.target, k);
      m.opacity += ((accent ? 0.55 : 0.35) - m.opacity) * k;
    });
    const s = stars.current;
    if (s && !reduced) {
      s.position.x += (state.pointer.x * -0.5 - s.position.x) * k;
      s.position.z += (state.pointer.y * 0.5 - s.position.z) * k;
      s.rotation.y = state.clock.elapsedTime * 0.006;
    }
  });

  return (
    <group scale={5}>
      <mesh raycast={() => null} renderOrder={-10}>
        <sphereGeometry args={[17, 32, 16]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {NEBULAS.map((n, i) => (
        <sprite
          key={i}
          position={n.pos}
          scale={[n.scale, n.scale, 1]}
          raycast={() => null}
        >
          <spriteMaterial
            ref={(m) => {
              mats.current[i] = m;
            }}
            map={glow}
            color={n.base}
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </sprite>
      ))}
      <group ref={stars}>
        <points raycast={() => null}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.06}
            color="#cfd6ff"
            transparent
            opacity={0.85}
            sizeAttenuation
            depthWrite={false}
            toneMapped={false}
          />
        </points>
      </group>
    </group>
  );
}

// Un juego del territorio: una ficha circular con su icono de línea sobre un poste y una peana; con el territorio activo
// sube y muestra su nombre y año
function GameNode({
  game,
  fallback,
  accent,
  position,
  radius,
  hover,
  vis,
  stagger,
}: {
  game: SagaGame;
  fallback: string;
  accent: string;
  position: [number, number, number];
  radius: number;
  hover: MutableRefObject<number>;
  vis: MutableRefObject<number>;
  stagger: boolean;
}) {
  const src = game.icon?.src ?? fallback;
  const aspect = game.icon ? game.icon.width / game.icon.height : 1;
  const icon = useTinted(src, accent);
  const label = useMemo(() => makeLabel(game, accent), [game, accent]);
  const lift = useRef<THREE.Group>(null);
  const iconMat = useRef<THREE.MeshBasicMaterial>(null);
  const pillMat = useRef<THREE.MeshBasicMaterial>(null);
  const discMat = useRef<THREE.MeshBasicMaterial>(null);
  useEffect(() => () => label.dispose(), [label]);

  const post = stagger ? 0.5 : 0.22;
  useFrame(() => {
    const h = hover.current;
    if (lift.current) lift.current.position.y = post + h * 0.22;
    const v = vis.current;
    if (iconMat.current) iconMat.current.opacity = v;
    if (discMat.current) discMat.current.opacity = 0.92 * v;
    if (pillMat.current) pillMat.current.opacity = h * v;
  });

  // El icono cabe dentro del círculo de la ficha
  const side = radius * 1.5;
  const w = aspect >= 1 ? side : side * aspect;
  const h = aspect >= 1 ? side / aspect : side;
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.15, 0.19, 0.08, 24]} />
        <meshStandardMaterial
          color="#1b1e26"
          metalness={0.8}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.012, 8, 32]} />
        <meshBasicMaterial color={accent} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.08 + post / 2, 0]}>
        <cylinderGeometry args={[0.012, 0.012, post, 8]} />
        <meshStandardMaterial color="#8b8f99" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={lift} position={[0, post, 0]}>
        <Billboard position={[0, radius + 0.08, 0]}>
          <mesh>
            <circleGeometry args={[radius, 40]} />
            <meshBasicMaterial
              ref={discMat}
              color="#0b0d12"
              transparent
              opacity={0.92}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <ringGeometry args={[radius * 0.92, radius, 48]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
          {icon && (
            <mesh position={[0, 0, 0.004]}>
              <planeGeometry args={[w, h]} />
              <meshBasicMaterial
                ref={iconMat}
                map={icon}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          )}
          <mesh position={[0, radius + 0.3, 0.01]} renderOrder={10}>
            <planeGeometry args={[1.0, 0.35]} />
            <meshBasicMaterial
              ref={pillMat}
              map={label}
              transparent
              opacity={0}
              depthTest={false}
              toneMapped={false}
            />
          </mesh>
        </Billboard>
      </group>
    </group>
  );
}

type StageMap = {
  color: THREE.CanvasTexture;
  depth: THREE.CanvasTexture;
  name: string;
};
type Ctx = CanvasRenderingContext2D;
// Un mapa del escenario: una captura real o un esquema dibujado (color y relieve a la vez)
type StageSource = {
  name: string;
  src?: string;
  draw?: (g: Ctx, d: Ctx, S: number) => void;
};

const level = (v: number) => {
  const c = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgb(${c},${c},${c})`;
};

// Rectángulo con su color y su altura (0 hondo, 1 alto)
function block(
  g: Ctx,
  d: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  lift: number,
) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
  d.fillStyle = level(lift);
  d.fillRect(x, y, w, h);
}
function disc(
  g: Ctx,
  d: Ctx,
  x: number,
  y: number,
  r: number,
  color: string,
  lift: number,
) {
  for (const [ctx, fill] of [
    [g, color],
    [d, level(lift)],
  ] as const) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
function ground(g: Ctx, d: Ctx, S: number, color: string, lift: number) {
  block(g, d, 0, 0, S, S, color, lift);
}
function letter(g: Ctx, text: string, x: number, y: number, color: string) {
  g.fillStyle = color;
  g.font = "bold 44px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y);
}

// Esquemas de mapa de cada universo sin capturas propias: planos con muros en relieve, no reproducciones fieles
function schematics(id: string): StageSource[] {
  if (id === "portal") {
    return [
      {
        name: "Cámara de pruebas (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#d9dee6", 0.25);
          g.strokeStyle = "rgba(120,130,145,0.5)";
          for (let i = 0; i <= S; i += S / 8) {
            g.beginPath();
            g.moveTo(i, 0);
            g.lineTo(i, S);
            g.moveTo(0, i);
            g.lineTo(S, i);
            g.stroke();
          }
          const t = S * 0.04;
          block(g, d, 0, 0, S, t, "#aab3bf", 0.95);
          block(g, d, 0, S - t, S, t, "#aab3bf", 0.95);
          block(g, d, 0, 0, t, S, "#aab3bf", 0.95);
          block(g, d, S - t, 0, t, S, "#aab3bf", 0.95);
          block(g, d, S * 0.5 - t / 2, 0, t, S * 0.52, "#aab3bf", 0.95);
          block(g, d, S * 0.5 - t / 2, S * 0.72, t, S * 0.28, "#aab3bf", 0.95);
          disc(g, d, S * 0.1, S * 0.3, S * 0.07, "#ff9a1f", 0.25);
          disc(g, d, S * 0.9, S * 0.7, S * 0.07, "#56c8ff", 0.25);
          disc(g, d, S * 0.3, S * 0.8, S * 0.05, "#c0392b", 0.4);
          block(g, d, S * 0.68, S * 0.18, S * 0.08, S * 0.08, "#b8c0ca", 0.65);
        },
      },
      {
        name: "Pasarelas y pozo de gel (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#cfd6df", 0.2);
          disc(g, d, S * 0.5, S * 0.5, S * 0.22, "#2e8f95", 0.0);
          block(g, d, S * 0.05, S * 0.1, S * 0.3, S * 0.12, "#e8ecf0", 0.55);
          block(g, d, S * 0.65, S * 0.78, S * 0.3, S * 0.12, "#e8ecf0", 0.55);
          block(g, d, S * 0.44, S * 0.04, S * 0.12, S * 0.3, "#e8ecf0", 0.7);
          block(g, d, S * 0.44, S * 0.66, S * 0.12, S * 0.3, "#e8ecf0", 0.7);
          disc(g, d, S * 0.15, S * 0.82, S * 0.06, "#ff9a1f", 0.2);
          disc(g, d, S * 0.85, S * 0.18, S * 0.06, "#56c8ff", 0.2);
        },
      },
    ];
  }
  if (id === "team-fortress") {
    return [
      {
        name: "2Fort (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#8a7a58", 0.3);
          block(g, d, S * 0.4, 0, S * 0.2, S, "#3b6fb5", 0.02);
          block(g, d, S * 0.04, S * 0.26, S * 0.28, S * 0.48, "#b8312b", 0.85);
          block(g, d, S * 0.09, S * 0.33, S * 0.18, S * 0.34, "#7a2420", 0.5);
          block(g, d, S * 0.68, S * 0.26, S * 0.28, S * 0.48, "#3b6fb5", 0.85);
          block(g, d, S * 0.73, S * 0.33, S * 0.18, S * 0.34, "#244c80", 0.5);
          block(g, d, S * 0.36, S * 0.46, S * 0.28, S * 0.08, "#6a5a48", 0.4);
          disc(g, d, S * 0.18, S * 0.5, S * 0.03, "#ffd9a0", 0.9);
          disc(g, d, S * 0.82, S * 0.5, S * 0.03, "#ffd9a0", 0.9);
        },
      },
      {
        name: "Dustbowl (esquema)",
        draw: (g, d, S) => {
          const bands = ["#a88f5e", "#9c8458", "#8f7a52", "#806c48", "#6e5e3e"];
          bands.forEach((color, i) => {
            block(g, d, (S * i) / 5, 0, S / 5 + 1, S, color, 0.15 + i * 0.18);
          });
          [0.1, 0.5, 0.88].forEach((x, i) => {
            disc(
              g,
              d,
              S * x,
              S * (0.35 + (i % 2) * 0.3),
              S * 0.045,
              i === 2 ? "#3b6fb5" : "#b8312b",
              0.2 + x * 0.7,
            );
          });
        },
      },
    ];
  }
  if (id === "left-4-dead") {
    return [
      {
        name: "Calles y refugio (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#2a2e27", 0.2);
          const cell = S / 5;
          for (let r = 0; r < 4; r += 1) {
            for (let c = 0; c < 4; c += 1) {
              const h = 0.55 + (((r * 7 + c * 3) % 5) / 5) * 0.4;
              block(
                g,
                d,
                cell * (c + 0.5) + 8,
                cell * (r + 0.5) + 8,
                cell - 16,
                cell - 16,
                "#4a4f48",
                h,
              );
            }
          }
          block(
            g,
            d,
            cell * 1.5 + 8,
            cell * 2.5 + 8,
            cell - 16,
            cell - 16,
            "#5b7a3a",
            0.95,
          );
          block(g, d, cell * 2 - 10, cell * 3.5 - 4, 20, 14, "#b3261a", 0.95);
          disc(g, d, S * 0.9, S * 0.1, S * 0.03, "#8db03c", 0.3);
          disc(g, d, S * 0.08, S * 0.92, S * 0.03, "#8db03c", 0.3);
        },
      },
      {
        name: "Puente y río (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#1d2b2b", 0.0);
          block(g, d, S * 0.44, 0, S * 0.12, S, "#555a55", 0.45);
          block(g, d, 0, S * 0.45, S * 0.2, S * 0.1, "#3a3d38", 0.3);
          block(g, d, S * 0.8, S * 0.45, S * 0.2, S * 0.1, "#3a3d38", 0.3);
          for (let i = 0; i < 6; i += 1) {
            block(
              g,
              d,
              S * (0.455 + (i % 2) * 0.05),
              S * (0.08 + i * 0.15),
              S * 0.04,
              S * 0.07,
              "#8a8f89",
              0.6,
            );
          }
          disc(g, d, S * 0.5, S * 0.92, S * 0.05, "#d8b52a", 0.5);
        },
      },
    ];
  }
  if (id === "counter-strike") {
    return [
      {
        name: "Dust (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#c4a36d", 0.25);
          const wallColor = "#8e7547";
          block(g, d, S * 0.3, S * 0.1, S * 0.04, S * 0.5, wallColor, 0.9);
          block(g, d, S * 0.62, S * 0.3, S * 0.04, S * 0.6, wallColor, 0.9);
          block(g, d, S * 0.1, S * 0.45, S * 0.3, S * 0.05, wallColor, 0.9);
          block(g, d, S * 0.48, S * 0.62, S * 0.3, S * 0.05, wallColor, 0.9);
          block(g, d, S * 0.76, S * 0.06, S * 0.2, S * 0.05, wallColor, 0.9);
          disc(g, d, S * 0.78, S * 0.26, S * 0.09, "#cf8a3c", 0.12);
          letter(g, "A", S * 0.78, S * 0.26, "#fff4dd");
          disc(g, d, S * 0.18, S * 0.22, S * 0.09, "#cf8a3c", 0.12);
          letter(g, "B", S * 0.18, S * 0.22, "#fff4dd");
          block(g, d, S * 0.35, S * 0.88, S * 0.3, S * 0.08, "#b88e4a", 0.35);
        },
      },
      {
        name: "Oficinas (esquema)",
        draw: (g, d, S) => {
          ground(g, d, S, "#b9ad92", 0.25);
          const t = S * 0.03;
          block(g, d, 0, 0, S, t, "#7b715c", 0.95);
          block(g, d, 0, S - t, S, t, "#7b715c", 0.95);
          block(g, d, 0, 0, t, S, "#7b715c", 0.95);
          block(g, d, S - t, 0, t, S, "#7b715c", 0.95);
          for (const x of [0.33, 0.66]) {
            block(g, d, S * x, 0, t, S * 0.35, "#7b715c", 0.95);
            block(g, d, S * x, S * 0.5, t, S * 0.2, "#7b715c", 0.95);
            block(g, d, S * x, S * 0.85, t, S * 0.15, "#7b715c", 0.95);
          }
          block(g, d, 0, S * 0.5, S * 0.3, t, "#7b715c", 0.95);
          block(g, d, S * 0.7, S * 0.4, S * 0.3, t, "#7b715c", 0.95);
          disc(g, d, S * 0.15, S * 0.25, S * 0.07, "#cf8a3c", 0.12);
          letter(g, "A", S * 0.15, S * 0.25, "#fff4dd");
          disc(g, d, S * 0.85, S * 0.75, S * 0.07, "#cf8a3c", 0.12);
          letter(g, "B", S * 0.85, S * 0.75, "#fff4dd");
        },
      },
    ];
  }
  return [];
}

// Cada fuente se convierte en color y relieve: una captura se recorta a cuadrado y su luminosidad, suavizada, hace de altura
function useStageMaps(id: string, maps: { name: string; src: string }[]) {
  const [loaded, setLoaded] = useState<StageMap[]>([]);
  useEffect(() => {
    let dead = false;
    let made: StageMap[] = [];
    const S = 384;
    const sources: StageSource[] =
      maps.length > 0
        ? maps.map((m) => ({ name: m.name, src: m.src }))
        : schematics(id);
    const finish = (
      name: string,
      color: HTMLCanvasElement,
      depth: HTMLCanvasElement,
    ) => {
      const c = new THREE.CanvasTexture(color);
      c.colorSpace = THREE.SRGBColorSpace;
      c.anisotropy = 8;
      return { color: c, depth: new THREE.CanvasTexture(depth), name };
    };
    Promise.all(
      sources.map(
        (source) =>
          new Promise<StageMap | null>((resolve) => {
            const color = document.createElement("canvas");
            color.width = color.height = S;
            const g = color.getContext("2d");
            const depth = document.createElement("canvas");
            depth.width = depth.height = S;
            const dg = depth.getContext("2d");
            if (!g || !dg) {
              resolve(null);
              return;
            }
            if (source.draw) {
              source.draw(g, dg, S);
              resolve(finish(source.name, color, depth));
              return;
            }
            const img = new Image();
            img.onload = () => {
              const side = Math.min(img.width, img.height);
              g.drawImage(
                img,
                (img.width - side) / 2,
                (img.height - side) / 2,
                side,
                side,
                0,
                0,
                S,
                S,
              );
              dg.filter = "grayscale(1) blur(3px) contrast(1.5)";
              dg.drawImage(color, 0, 0);
              resolve(finish(source.name, color, depth));
            };
            img.onerror = () => resolve(null);
            img.src = `/_next/image?url=${encodeURIComponent(source.src ?? "")}&w=384&q=75`;
          }),
      ),
    ).then((list) => {
      const ok = list.filter((item): item is StageMap => item !== null);
      if (dead) {
        ok.forEach((item) => {
          item.color.dispose();
          item.depth.dispose();
        });
        return;
      }
      made = ok;
      setLoaded(ok);
    });
    return () => {
      dead = true;
      made.forEach((item) => {
        item.color.dispose();
        item.depth.dispose();
      });
    };
  }, [id, maps]);
  return loaded;
}

// Rótulo con el nombre del mapa que se está viendo
function makeMapName(name: string, accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "#e6e9f0";
    g.font = "600 30px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,0.9)";
    g.shadowBlur = 10;
    g.fillText(name.length > 34 ? `${name.slice(0, 33)}…` : name, 256, 34);
    g.fillStyle = accent;
    g.fillRect(206, 56, 100, 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// El suelo del territorio es una maqueta en relieve de los mapas del universo: gira como un plato y, cada pocos segundos,
// se aplana, cambia de mapa y vuelve a subir
function MapStage({
  id,
  maps,
  R,
  accent,
  hover,
  reduced,
  stage,
}: {
  id: string;
  maps: { name: string; src: string }[];
  R: number;
  accent: string;
  hover: MutableRefObject<number>;
  reduced: boolean;
  // Mapa que fija la escena en curso; sin él, el escenario cambia solo
  stage?: number;
}) {
  const loaded = useStageMaps(id, maps);
  const [index, setIndex] = useState(0);
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const nameMat = useRef<THREE.MeshBasicMaterial>(null);
  const phase = useRef({
    t0: 0,
    factor: 1,
    step: "idle" as "idle" | "down" | "up",
  });
  const cur = loaded[index % Math.max(loaded.length, 1)];
  const nameTexture = useMemo(
    () => (cur ? makeMapName(cur.name, accent) : null),
    [cur, accent],
  );
  useEffect(() => () => nameTexture?.dispose(), [nameTexture]);

  useFrame((state, delta) => {
    const m = mat.current;
    if (!m || !mesh.current) return;
    const t = state.clock.elapsedTime;
    const s = phase.current;
    const goal =
      stage === undefined ? null : stage % Math.max(loaded.length, 1);
    if (reduced && goal !== null && goal !== index) setIndex(goal);
    if (!reduced && loaded.length > 1) {
      if (s.step === "idle" && goal === null && t - s.t0 > 6.5) s.step = "down";
      if (s.step === "idle" && goal !== null && goal !== index) s.step = "down";
      if (s.step === "down") {
        s.factor = Math.max(0, s.factor - delta * 2.2);
        if (s.factor === 0) {
          setIndex((value) => goal ?? (value + 1) % loaded.length);
          s.step = "up";
        }
      } else if (s.step === "up") {
        s.factor = Math.min(1, s.factor + delta * 1.6);
        if (s.factor === 1) {
          s.step = "idle";
          s.t0 = t;
        }
      }
    }
    m.displacementScale = (0.02 + 0.11 * s.factor) * (1 + hover.current * 0.7);
  });

  const feather = useMemo(() => featherMask(), []);
  if (!cur) return null;
  return (
    <>
      <mesh
        ref={mesh}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.064, 0]}
        raycast={() => null}
      >
        {/* 48 × 48 segmentos bastan para un relieve de 0,13 de alto: con 96 eran 18 mil triángulos por territorio */}
        <planeGeometry args={[R * 1.97, R * 1.97, 48, 48]} />
        <meshStandardMaterial
          ref={mat}
          map={cur.color}
          alphaMap={feather}
          transparent
          depthWrite={false}
          displacementMap={cur.depth}
          displacementScale={0.13}
          displacementBias={-0.01}
          roughness={0.85}
          metalness={0.1}
        />
      </mesh>
      {nameTexture && (
        <Billboard position={[0, 0.16, R + 0.72]}>
          <mesh raycast={() => null}>
            <planeGeometry args={[R * 1.6, R * 0.2]} />
            <meshBasicMaterial
              ref={nameMat}
              map={nameTexture}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </Billboard>
      )}
    </>
  );
}

// Ruido de valores con tres octavas: da las colinas del mapa
function valueNoise(x: number, z: number) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const at = (a: number, b: number) => hashN(a * 57 + b * 131);
  const [a, b, c, d] = [
    at(xi, zi),
    at(xi + 1, zi),
    at(xi, zi + 1),
    at(xi + 1, zi + 1),
  ];
  return (
    a +
    (b - a) * ease(xf) +
    (c - a) * ease(zf) +
    (a - b - c + d) * ease(xf) * ease(zf)
  );
}
const fbm = (x: number, z: number) =>
  valueNoise(x * 0.11, z * 0.11) * 0.6 +
  valueNoise(x * 0.28, z * 0.28) * 0.3 +
  valueNoise(x * 0.7, z * 0.7) * 0.1;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ghost: isla de un universo que todavía no existe (más pequeña, sin bioma y sin montañas altas)
type Zone = {
  x: number;
  z: number;
  w: number;
  d: number;
  tint?: string;
  ghost?: boolean;
};

// Color del terreno alrededor de cada universo
const BIOME: Record<string, string> = {
  "half-life": "#34363c",
  portal: "#9aa3ad",
  "team-fortress": "#7a5238",
  "left-4-dead": "#2a3328",
  "counter-strike": "#8a7650",
};

// Factor de brillo del suelo en (x, z) según el universo del terreno (por su tinte): ~1 es neutro, menos oscurece
function biomeDetail(tint: string | undefined, x: number, z: number) {
  switch (tint) {
    // Half-Life: roca oscura de Black Mesa con grietas
    case BIOME["half-life"]: {
      const crack = Math.abs(valueNoise(x * 4.5, z * 4.5) - 0.5);
      return (
        (0.84 + valueNoise(x * 9, z * 9) * 0.3) * (crack < 0.035 ? 0.55 : 1)
      );
    }
    // Portal: losas de Aperture con juntas finas y paneles de distinto brillo
    case BIOME.portal: {
      const cx = Math.floor(x * 2);
      const cz = Math.floor(z * 2);
      const joint = x * 2 - cx < 0.06 || z * 2 - cz < 0.06 ? 0.8 : 1;
      return joint * (0.94 + ((cx * 73 + cz * 151) % 7) * 0.012);
    }
    // Team Fortress: estratos rojizos de cañón
    case BIOME["team-fortress"]:
      return 0.88 + 0.14 * Math.sin(z * 7 + fbm(x * 0.8, z * 0.8) * 7);
    // Left 4 Dead: arbolado oscuro a manchas
    case BIOME["left-4-dead"]:
      return valueNoise(x * 7, z * 7) > 0.62 ? 0.62 : 1.08;
    // Counter-Strike: rizado de dunas
    case BIOME["counter-strike"]:
      return 0.94 + 0.08 * Math.sin((x * 0.7 + z * 1.1) * 8 + fbm(x, z) * 8);
    default:
      return 1;
  }
}

// Máscara de borde suave para el suelo y la maqueta de cada zona: opaca en el centro y transparente en el borde, para que
// la escena se funda con la tierra del continente en vez de verse como una placa rectangular
let featherBase: THREE.DataTexture | null = null;
function featherMask() {
  if (featherBase) return featherBase;
  const N = 128;
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y += 1) {
    for (let x = 0; x < N; x += 1) {
      const u = (x + 0.5) / N - 0.5;
      const v = (y + 0.5) / N - 0.5;
      // Cuadrado redondeado: la norma 4 se acerca a un cuadrado con las esquinas suavizadas
      const d = Math.pow(
        Math.pow(Math.abs(u) * 2, 4) + Math.pow(Math.abs(v) * 2, 4),
        0.25,
      );
      const a = 1 - smooth(0.86, 1, d);
      const o = (y * N + x) * 4;
      data[o] = data[o + 1] = data[o + 2] = Math.round(a * 255);
      data[o + 3] = 255;
    }
  }
  featherBase = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  featherBase.magFilter = THREE.LinearFilter;
  featherBase.minFilter = THREE.LinearFilter;
  featherBase.needsUpdate = true;
  return featherBase;
}

// Nivel del mar y fondo marino: la tierra firme parte de 0 (el suelo de las zonas) y el agua queda un poco por debajo
const SEA_FLOOR = -0.3;
const SEA_LEVEL = -0.1;

// Cuánta tierra hay en un punto (0 mar, 1 continente): cada zona es el núcleo de un continente cuya costa se deforma con
// ruido para que no sea un rectángulo; el borde del mapa siempre es mar
function landAt(
  x: number,
  z: number,
  zones: Zone[],
  halfW: number,
  halfD: number,
) {
  let best = 0;
  for (const zone of zones) {
    const dx = Math.max(Math.abs(x - zone.x) - zone.w / 2, 0);
    const dz = Math.max(Math.abs(z - zone.z) - zone.d / 2, 0);
    const dist = Math.hypot(dx, dz);
    // El ruido mueve la costa como mucho 2,3 hacia dentro: más lejos que 4,7 no hay tierra de esta zona (y se ahorra el ruido)
    if (dist > 4.7) continue;
    const warp =
      (fbm(x * 1.6 + zone.x * 3.1, z * 1.6 + zone.z * 1.7) - 0.5) * 3.4 +
      (valueNoise(x * 1.4 + zone.z, z * 1.4 + zone.x) - 0.5) * 1.2;
    best = Math.max(best, 1 - smooth(0.4, 2.4, dist + warp));
  }
  const edge = Math.min(
    smooth(0, 2, halfW - Math.abs(x)),
    smooth(0, 2, halfD - Math.abs(z)),
  );
  return best * edge;
}

// Altura del terreno: fondo marino, costa, colinas y montañas entre los lugares y llano bajo cada zona
function heightAt(
  x: number,
  z: number,
  zones: Zone[],
  halfW: number,
  halfD: number,
  // Si quien llama ya calculó la tierra de este punto, se reutiliza
  known?: number,
) {
  const land = known ?? landAt(x, z, zones, halfW, halfD);
  const shore = SEA_FLOOR - SEA_FLOOR * smooth(0.1, 0.55, land);
  let mask = 1;
  let peak = 7;
  for (const zone of zones) {
    const dx = Math.max(Math.abs(x - zone.x) - zone.w / 2, 0);
    const dz = Math.max(Math.abs(z - zone.z) - zone.d / 2, 0);
    mask = Math.min(mask, smooth(0.5, 5, Math.hypot(dx, dz)));
    if (zone.ghost && Math.hypot(dx, dz) < 4) peak = 2.5;
  }
  const hills = Math.max(0, fbm(x, z) - 0.38) * peak;
  return shore + hills * mask * smooth(0.5, 1, land);
}

const LOW = new THREE.Color("#233a2c");
const MID = new THREE.Color("#42593a");
const HIGH = new THREE.Color("#6f6a5a");
const PEAK = new THREE.Color("#b0b0a6");
const SAND = new THREE.Color("#b3a57c");
const DEEP = new THREE.Color("#0b1c2e");
const SHALLOW = new THREE.Color("#1d5367");

// Los mismos colores como [r, g, b] lineales: el pintado del mapa hace millones de mezclas y con objetos Color era lento
const toRgb = (color: THREE.Color) => [color.r, color.g, color.b];
const LOW_RGB = toRgb(LOW);
const MID_RGB = toRgb(MID);
const HIGH_RGB = toRgb(HIGH);
const PEAK_RGB = toRgb(PEAK);
const SAND_RGB = toRgb(SAND);
const DEEP_RGB = toRgb(DEEP);
const SHALLOW_RGB = toRgb(SHALLOW);
const SEA_RGB = DEEP_RGB;
// o = a + (b - a) * k, componente a componente
const mix = (o: number[], a: number[], b: number[], k: number) => {
  o[0] = a[0] + (b[0] - a[0]) * k;
  o[1] = a[1] + (b[1] - a[1]) * k;
  o[2] = a[2] + (b[2] - a[2]) * k;
};
// De lineal a sRGB (lo que espera una textura de color)
const srgb = (v: number) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;

// El mapa: una pieza de terreno en relieve sobre la mesa, con llanos para cada zona y caminos que las unen
function MapTerrain({
  width,
  depth,
  zones,
  roads,
}: {
  width: number;
  depth: number;
  zones: Zone[];
  roads: [Zone, Zone][];
}) {
  // La malla solo lleva la altura (pocos triángulos); el color de la costa, el mar y los biomas va en una textura pequeña
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      width,
      depth,
      Math.round(width * 3),
      Math.round(depth * 3),
    );
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      pos.setY(
        i,
        heightAt(pos.getX(i), pos.getZ(i), zones, width / 2, depth / 2),
      );
    }
    geo.computeVertexNormals();
    return geo;
  }, [width, depth, zones]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // Textura de color: una vez por mapa, a unos 7 píxeles por unidad. Se pinta por trozos entre fotogramas para no bloquear
  // la página; hasta entonces es todo mar
  const rowRef = useRef(0);
  const [colorMap, paintColorMap] = useMemo(() => {
    const TW = Math.round(width * 18);
    const TH = Math.round(depth * 18);
    const data = new Uint8Array(TW * TH * 4);
    const sea = SEA_RGB.map((v) => Math.round(srgb(v) * 255));
    for (let i = 0; i < TW * TH; i += 1)
      data.set([sea[0], sea[1], sea[2], 255], i * 4);
    const texture = new THREE.DataTexture(data, TW, TH, THREE.RGBAFormat);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    const biomes = zones.map((zone) =>
      zone.tint ? toRgb(new THREE.Color(zone.tint)) : null,
    );
    const c = [0, 0, 0];
    // Pinta filas hasta agotar el presupuesto de tiempo; devuelve true al terminar
    const paint = (budgetMs: number) => {
      const until = performance.now() + budgetMs;
      while (rowRef.current < TH && performance.now() < until) {
        const row = rowRef.current;
        // v = 0 es el borde de z positiva en la malla girada
        const z = depth / 2 - ((row + 0.5) / TH) * depth;
        for (let col = 0; col < TW; col += 1) {
          const x = -width / 2 + ((col + 0.5) / TW) * width;
          const land = landAt(x, z, zones, width / 2, depth / 2);
          const h = heightAt(x, z, zones, width / 2, depth / 2, land);
          const t = h / 4;
          if (t < 0.25) mix(c, LOW_RGB, MID_RGB, Math.max(0, t) / 0.25);
          else if (t < 0.6) mix(c, MID_RGB, HIGH_RGB, (t - 0.25) / 0.35);
          else mix(c, HIGH_RGB, PEAK_RGB, Math.min(1, (t - 0.6) / 0.4));
          // El suelo cercano a una zona toma el color de su universo y se funde con el resto del mapa
          let near = -1;
          let nearDist = 99;
          for (let k = 0; k < zones.length; k += 1) {
            const zone = zones[k];
            if (!biomes[k]) continue;
            const dx = Math.max(Math.abs(x - zone.x) - zone.w / 2, 0);
            const dz = Math.max(Math.abs(z - zone.z) - zone.d / 2, 0);
            const dist = Math.hypot(dx, dz);
            if (dist < nearDist) {
              nearDist = dist;
              near = k;
            }
          }
          const biome = near >= 0 ? biomes[near] : null;
          if (biome) mix(c, c, biome, 0.85 * (1 - smooth(1.5, 9, nearDist)));
          // Detalle propio de cada universo (grietas, paneles, estratos, arbolado, dunas), más fuerte cerca de su zona
          if (near >= 0 && biome) {
            const k = biomeDetail(zones[near].tint, x, z) - 1;
            const f = 1 + k * (1 - smooth(2, 10, nearDist));
            c[0] *= f;
            c[1] *= f;
            c[2] *= f;
          }
          // Curvas de nivel de carta topográfica sobre la tierra firme
          const contour = Math.abs(((h * 6) % 1) - 0.5);
          if (land > 0.8 && h > 0.15 && contour > 0.46) {
            c[0] *= 0.8;
            c[1] *= 0.8;
            c[2] *= 0.8;
          }
          const grain = 0.85 + valueNoise(x * 1.7, z * 1.7) * 0.3;
          c[0] *= grain;
          c[1] *= grain;
          c[2] *= grain;
          // Playa en la costa y mar donde no hay tierra
          mix(c, c, SAND_RGB, 0.8 * (1 - smooth(0.45, 0.7, land)));
          const wet = 1 - smooth(SEA_LEVEL - 0.07, SEA_LEVEL + 0.09, h);
          if (wet > 0) {
            const depthK = smooth(SEA_FLOOR, SEA_LEVEL, h);
            const sb = [
              DEEP_RGB[0] + (SHALLOW_RGB[0] - DEEP_RGB[0]) * depthK,
              DEEP_RGB[1] + (SHALLOW_RGB[1] - DEEP_RGB[1]) * depthK,
              DEEP_RGB[2] + (SHALLOW_RGB[2] - DEEP_RGB[2]) * depthK,
            ];
            mix(c, c, sb, wet);
          }
          const o = (row * TW + col) * 4;
          data[o] = Math.round(srgb(c[0]) * 255);
          data[o + 1] = Math.round(srgb(c[1]) * 255);
          data[o + 2] = Math.round(srgb(c[2]) * 255);
        }
        rowRef.current = row + 1;
      }
      texture.needsUpdate = true;
      return rowRef.current >= TH;
    };
    return [texture, paint] as const;
  }, [width, depth, zones]);
  useEffect(() => {
    let timer = 0;
    rowRef.current = 0;
    // Trozos de 8 ms con respiro entre ellos: no dependen de los fotogramas, que pueden ir lentos
    const step = () => {
      if (!paintColorMap(8)) timer = window.setTimeout(step, 0);
    };
    timer = window.setTimeout(step, 0);
    return () => window.clearTimeout(timer);
  }, [paintColorMap]);
  useEffect(() => () => colorMap.dispose(), [colorMap]);

  // Rutas marítimas: una curva suave de costa a costa. Empiezan en el borde de cada zona (no bajo su escena) y llevan un
  // puerto en cada extremo; sobre el mar van un poco por encima del fondo
  const routes = useMemo(
    () =>
      roads.map(([a, b]) => {
        const mx = (a.x + b.x) / 2 + (b.z - a.z) * 0.12;
        const mz = (a.z + b.z) / 2 - (b.x - a.x) * 0.12;
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(a.x, 0, a.z),
          new THREE.Vector3(mx, 0, mz),
          new THREE.Vector3(b.x, 0, b.z),
        );
        const all = curve.getPoints(80);
        const outside = (point: THREE.Vector3, zone: Zone) =>
          Math.abs(point.x - zone.x) > zone.w / 2 + 0.4 ||
          Math.abs(point.z - zone.z) > zone.d / 2 + 0.4;
        const first = Math.max(
          all.findIndex((point) => outside(point, a)),
          0,
        );
        let last = all.length - 1;
        while (last > first && !outside(all[last], b)) last -= 1;
        const points = all
          .slice(first, last + 1)
          .map((point): [number, number, number] => [
            point.x,
            Math.max(
              heightAt(point.x, point.z, zones, width / 2, depth / 2),
              SEA_LEVEL,
            ) + 0.07,
            point.z,
          ]);
        return { points, ports: [points[0], points[points.length - 1]] };
      }),
    [roads, zones, width, depth],
  );

  return (
    <group>
      <mesh geometry={geometry} raycast={() => null}>
        <meshStandardMaterial
          map={colorMap}
          emissive="#ffffff"
          emissiveMap={colorMap}
          emissiveIntensity={0.45}
          roughness={0.95}
          metalness={0.05}
        />
      </mesh>
      {routes.map(({ points, ports }, i) => (
        <group key={i}>
          {/* Base oscura para que la ruta se lea sobre el mar y sobre la tierra */}
          <Line
            points={points}
            color="#04060c"
            lineWidth={5}
            transparent
            opacity={0.55}
            raycast={() => null}
          />
          <Line
            points={points}
            color="#e8d28a"
            lineWidth={2}
            dashed
            dashSize={0.5}
            gapSize={0.36}
            transparent
            opacity={0.85}
            raycast={() => null}
          />
          {/* Puertos: un anillo con un punto en cada extremo */}
          {ports.map((port, k) => (
            <group key={k} position={[port[0], port[1] + 0.02, port[2]]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
                <ringGeometry args={[0.2, 0.3, 24]} />
                <meshBasicMaterial color="#e8d28a" toneMapped={false} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
                <circleGeometry args={[0.1, 16]} />
                <meshBasicMaterial color="#e8d28a" toneMapped={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// Decorado de cada zona: construcciones de su universo en los bordes y las esquinas, para no tapar la escena del centro.
// Medidas para una zona de 8,2 x 7,2 (la escena ocupa un círculo de unos 2,8 de radio); el grupo se escala con el radio
type V3 = [number, number, number];
function Prop({
  p,
  s: size,
  color,
  shape = "box",
  glow = false,
  rot = 0,
  opacity = 1,
}: {
  p: V3;
  s: V3;
  color: string;
  shape?: "box" | "cyl" | "cone" | "sphere";
  glow?: boolean;
  rot?: number;
  opacity?: number;
}) {
  const Material = glow ? (
    <meshBasicMaterial
      color={color}
      toneMapped={false}
      transparent={opacity < 1}
      opacity={opacity}
    />
  ) : (
    <meshStandardMaterial
      color={color}
      roughness={0.75}
      metalness={0.25}
      transparent={opacity < 1}
      opacity={opacity}
    />
  );
  return (
    <mesh
      position={[p[0], p[1] + size[1] / 2, p[2]]}
      rotation={[0, rot, 0]}
      raycast={() => null}
    >
      {shape === "box" && <boxGeometry args={size} />}
      {shape === "cyl" && (
        <cylinderGeometry args={[size[0] / 2, size[0] / 2, size[1], 18]} />
      )}
      {shape === "cone" && <coneGeometry args={[size[0] / 2, size[1], 18]} />}
      {shape === "sphere" && <sphereGeometry args={[size[0] / 2, 14, 10]} />}
      {Material}
    </mesh>
  );
}

function ZoneDecor({ id }: { id: string }) {
  if (id === "half-life") {
    // Complejo de Black Mesa: torre de refrigeración, búnkeres, antena con luz roja, vía y parabólica
    return (
      <group>
        <Prop
          p={[-3.3, 0, -2.8]}
          s={[1.3, 1.5, 1.3]}
          color="#3a3d45"
          shape="cyl"
        />
        <Prop
          p={[-3.3, 1.5, -2.8]}
          s={[0.9, 0.5, 0.9]}
          color="#555963"
          shape="cone"
        />
        <Prop p={[3.2, 0, -2.9]} s={[1.5, 0.8, 1]} color="#2b2d33" />
        <Prop p={[3.2, 0.8, -2.9]} s={[1.6, 0.08, 1.1]} color="#f39a2e" glow />
        <Prop p={[3.45, 0, 2.7]} s={[1.2, 0.7, 0.9]} color="#34363d" />
        <Prop p={[-3.5, 0, 2.7]} s={[0.7, 1.9, 0.12]} color="#8b8f99" />
        <Prop
          p={[-3.5, 1.9, 2.7]}
          s={[0.22, 0.22, 0.22]}
          color="#ff3a2a"
          shape="sphere"
          glow
        />
        <Prop p={[0, 0, -3.4]} s={[7, 0.06, 0.16]} color="#6a6d75" />
        <Prop p={[0, 0, -3.1]} s={[7, 0.06, 0.16]} color="#6a6d75" />
        <Prop
          p={[1.6, 0, -2.2]}
          s={[0.12, 1.1, 0.12]}
          color="#8b8f99"
          shape="cyl"
        />
        <Prop
          p={[1.6, 1.1, -2.2]}
          s={[0.9, 0.18, 0.9]}
          color="#b4b8c2"
          shape="cone"
          rot={0.4}
        />
      </group>
    );
  }
  if (id === "portal") {
    // Centro de Aperture: muros blancos con portales, ventanal de observación y paneles de luz
    return (
      <group>
        <Prop p={[0, 0, -3.5]} s={[7.4, 1.5, 0.14]} color="#e6ebf0" />
        <Prop p={[-3.7, 0, -0.3]} s={[0.14, 1.5, 6.6]} color="#dde3e9" />
        <Prop
          p={[-1.8, 0.25, -3.4]}
          s={[1.6, 0.7, 0.05]}
          color="#9fd8ff"
          opacity={0.45}
        />
        <Prop
          p={[1.7, 0.2, -3.42]}
          s={[0.9, 1.1, 0.05]}
          color="#ff9a1f"
          glow
          opacity={0.85}
        />
        <Prop
          p={[-3.62, 0.2, 1.6]}
          s={[0.05, 1.1, 0.9]}
          color="#56c8ff"
          glow
          opacity={0.85}
        />
        <Prop
          p={[3.4, 0, -2.4]}
          s={[0.5, 1.9, 0.5]}
          color="#c9ced6"
          shape="cyl"
        />
        <Prop
          p={[3.4, 1.9, -2.4]}
          s={[0.55, 0.06, 0.55]}
          color="#ffffff"
          glow
        />
        <Prop p={[3.3, 0, 2.7]} s={[0.9, 0.05, 0.9]} color="#e8ecf0" />
        <Prop p={[3.3, 0.05, 2.7]} s={[0.5, 0.04, 0.5]} color="#56c8ff" glow />
        <Prop
          p={[-3.2, 0, 3]}
          s={[0.55, 0.5, 0.55]}
          color="#c9ced6"
          rot={0.5}
        />
      </group>
    );
  }
  if (id === "team-fortress") {
    // Cañón: base RED a un lado, base BLU al otro, con banderas, vallas y rocas
    return (
      <group>
        <Prop p={[-3.1, 0, -0.2]} s={[1.5, 1.2, 2.2]} color="#b8312b" />
        <Prop p={[-3.1, 1.2, -0.2]} s={[1.7, 0.12, 2.4]} color="#7a2420" />
        <Prop
          p={[-3.1, 1.3, -1.4]}
          s={[0.05, 1.1, 0.05]}
          color="#d8d2c4"
          shape="cyl"
        />
        <Prop p={[-2.9, 2.0, -1.4]} s={[0.5, 0.3, 0.03]} color="#e8665f" glow />
        <Prop p={[3.1, 0, -0.2]} s={[1.5, 1.2, 2.2]} color="#3b6fb5" />
        <Prop p={[3.1, 1.2, -0.2]} s={[1.7, 0.12, 2.4]} color="#244c80" />
        <Prop
          p={[3.1, 1.3, -1.4]}
          s={[0.05, 1.1, 0.05]}
          color="#d8d2c4"
          shape="cyl"
        />
        <Prop p={[3.3, 2.0, -1.4]} s={[0.5, 0.3, 0.03]} color="#5b8fcb" glow />
        <Prop
          p={[-1.2, 0, -3.3]}
          s={[1.4, 1.3, 0.8]}
          color="#6e5a46"
          rot={0.2}
        />
        <Prop
          p={[0.9, 0, -3.4]}
          s={[1.9, 0.9, 0.7]}
          color="#7b6650"
          rot={-0.15}
        />
        <Prop p={[0, 0, 3.1]} s={[5.4, 0.4, 0.1]} color="#5a4a3a" />
        <Prop
          p={[-3.2, 0, 3.1]}
          s={[0.9, 0.7, 0.9]}
          color="#6e5a46"
          rot={0.3}
        />
        <Prop p={[3.3, 0, 3]} s={[0.8, 0.6, 0.8]} color="#6e5a46" rot={-0.4} />
      </group>
    );
  }
  if (id === "left-4-dead") {
    // Refugio: edificio con puerta de seguridad, vallas, coches abandonados, farola y sacos de arena
    return (
      <group>
        <Prop p={[0, 0, -3.1]} s={[2.8, 1.4, 1.2]} color="#3a4538" />
        <Prop p={[0, 1.4, -3.1]} s={[3, 0.12, 1.4]} color="#2b3329" />
        <Prop p={[0, 0, -2.5]} s={[0.55, 0.95, 0.05]} color="#b3261a" />
        <Prop
          p={[-3.3, 0, 0.6]}
          s={[1.5, 0.6, 0.8]}
          color="#6b3e32"
          rot={0.5}
        />
        <Prop
          p={[-3.3, 0.6, 0.6]}
          s={[0.8, 0.3, 0.7]}
          color="#4d3a33"
          rot={0.5}
        />
        <Prop
          p={[3.3, 0, 1.4]}
          s={[1.5, 0.6, 0.8]}
          color="#40505a"
          rot={-0.4}
        />
        <Prop
          p={[3.3, 0.6, 1.4]}
          s={[0.8, 0.3, 0.7]}
          color="#34424a"
          rot={-0.4}
        />
        <Prop
          p={[3.4, 0, -2.4]}
          s={[0.1, 2.2, 0.1]}
          color="#4b4f4b"
          shape="cyl"
        />
        <Prop
          p={[3.4, 2.2, -2.4]}
          s={[0.35, 0.18, 0.35]}
          color="#ffd9a0"
          glow
        />
        <Prop p={[-3.2, 0, 3]} s={[0.9, 0.35, 0.45]} color="#8a7c5a" />
        <Prop p={[-2.7, 0, 3.05]} s={[0.7, 0.3, 0.45]} color="#8a7c5a" />
        <Prop
          p={[0, 0, 3.4]}
          s={[7, 0.8, 0.05]}
          color="#555a55"
          opacity={0.6}
        />
        <Prop
          p={[-3.9, 0, 0]}
          s={[0.05, 0.8, 5.6]}
          color="#555a55"
          opacity={0.6}
        />
      </group>
    );
  }
  // Counter-Strike: Dust, con muros de adobe, arcos, cajas y las zonas de bomba
  return (
    <group>
      <Prop p={[0, 0, -3.4]} s={[7.2, 1.1, 0.35]} color="#9a8660" />
      <Prop p={[-3.8, 0, 0]} s={[0.35, 1.1, 6.4]} color="#8e7a56" />
      <Prop p={[-1.2, 0, -3.3]} s={[1.1, 1.6, 0.4]} color="#a89268" />
      <Prop
        p={[-1.2, 1.6, -3.3]}
        s={[0.55, 0.4, 0.4]}
        color="#a89268"
        shape="cyl"
        rot={Math.PI / 2}
      />
      <Prop p={[3.3, 0, -2.6]} s={[0.8, 0.8, 0.8]} color="#7a6446" />
      <Prop
        p={[3.3, 0.8, -2.6]}
        s={[0.7, 0.7, 0.7]}
        color="#8a7452"
        rot={0.4}
      />
      <Prop p={[3.5, 0, 2.5]} s={[0.8, 0.8, 0.8]} color="#7a6446" rot={0.3} />
      <Prop p={[-3.2, 0, 3]} s={[0.9, 0.55, 0.9]} color="#7a6446" />
      <Prop
        p={[3.3, 0, 0.2]}
        s={[0.9, 0.04, 0.9]}
        color="#cf8a3c"
        glow
        opacity={0.9}
      />
      <Prop
        p={[-3.2, 0, -1.4]}
        s={[0.9, 0.04, 0.9]}
        color="#cf8a3c"
        glow
        opacity={0.9}
      />
      <Prop p={[0.2, 0, 3.3]} s={[1.6, 0.7, 0.3]} color="#6f5c40" />
    </group>
  );
}

// Una escena al azar distinta de la actual
function otherScene(current: number, count: number) {
  if (count < 2) return 0;
  const pick = Math.floor(Math.random() * (count - 1));
  return pick >= current ? pick + 1 : pick;
}

function Territory({
  saga,
  glow,
  spot,
  reduced,
  selected,
  dim,
  onTap,
  onHover,
}: {
  saga: SagaWorldData;
  glow: THREE.Texture;
  spot: Spot;
  reduced: boolean;
  // Elegido con un toque: en táctil abre el territorio sin entrar todavía
  selected: boolean;
  // Otro territorio está activo: este baja su brillo
  dim: boolean;
  onTap: (slug: string) => void;
  onHover: (slug: string | null) => void;
}) {
  const R = spot.r;
  const [W, D] = zoneSize(R);
  const inner = useRef<THREE.Group>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);
  const hover = useRef(0);
  const target = useRef(0);
  const vis = useRef(1);
  // Escenas guionizadas del universo (si las tiene): cada una dura lo suyo y se pasa a la siguiente en bucle
  const scenes = SCENES[saga.id];
  // La escena en curso y la siguiente, elegida ya al empezar la actual para precargar sus modelos y que al cambiar no haya
  // un hueco sin personajes
  const [pair, setPair] = useState<{ index: number; next: number } | null>(
    null,
  );
  // Qué escena tiene ya sus modelos cargados: su temporizador no corre hasta entonces
  const [ready, setReady] = useState(-1);
  // Con movimiento reducido se muestra siempre la primera escena; sin él, la que se eligió al azar al seleccionar la zona
  const live =
    selected && scenes ? (reduced ? { index: 0, next: 0 } : pair) : null;
  const sceneIndex = live?.index ?? 0;
  // Cada escena puede pedir el mapa de su juego (HL2 sobre un mapa de HL2); si no lo hay, vale su número de mapa
  // Sin seleccionar no hay escena en curso: el mapa se queda siempre con el de la primera
  const current = scenes?.[(selected ? sceneIndex : 0) % scenes.length];
  const gameMap = current?.game
    ? (saga.maps ?? []).findIndex((m) => m.game === current.game)
    : -1;
  const stage = gameMap >= 0 ? gameMap : current?.stage;
  // Las escenas solo corren (y sus modelos solo se descargan) en la zona seleccionada: con el mapa quieto no se anima nada
  useEffect(() => {
    if (!scenes || reduced || !selected) return;
    const id = window.setTimeout(() => {
      const first = Math.floor(Math.random() * scenes.length);
      setPair({ index: first, next: otherScene(first, scenes.length) });
    }, 0);
    return () => {
      window.clearTimeout(id);
      // Al salir de la zona se olvida la escena: la próxima vez se elige otra y se espera a que sus modelos carguen
      setPair(null);
      setReady(-1);
    };
  }, [scenes, reduced, selected]);
  const liveIndex = live?.index;
  const liveNext = live?.next;
  useEffect(() => {
    if (
      !scenes ||
      reduced ||
      liveIndex === undefined ||
      liveNext === undefined ||
      ready !== liveIndex
    )
      return;
    const id = window.setTimeout(
      () =>
        setPair({
          index: liveNext,
          next: otherScene(liveNext, scenes.length),
        }),
      scenes[liveIndex % scenes.length].duration * 1000,
    );
    return () => window.clearTimeout(id);
  }, [scenes, liveIndex, liveNext, ready, reduced]);
  const frame = useRef(0);
  const feather = useMemo(() => featherMask(), []);
  const ground = useMemo(
    () => makeGround(saga.id, saga.accent),
    [saga.id, saga.accent],
  );
  const nameMap = useMemo(
    () => makeName(saga.name, saga.accent),
    [saga.name, saga.accent],
  );
  const loadingMap = useMemo(
    () => makeName("Cargando…", saga.accent),
    [saga.accent],
  );
  // Escena elegida cuyos modelos aún se están descargando: se avisa para que la zona no parezca vacía
  // (solo hasta la primera escena: los cambios siguientes ya llegan precargados)
  const loading = selected && !!scenes && ready < 0;
  const count = saga.games.length;
  const tokenRadius = Math.min(R * 0.17, 0.27);

  useEffect(
    () => () => {
      ground.dispose();
      nameMap.dispose();
      loadingMap.dispose();
      document.body.style.cursor = "";
    },
    [ground, nameMap, loadingMap],
  );

  useFrame((state, delta) => {
    hover.current +=
      ((target.current || (selected ? 1 : 0)) - hover.current) *
      (1 - Math.exp(-8 * delta));
    const h = hover.current;
    const fade = 1 - Math.exp(-6 * delta);
    vis.current += ((dim ? 0.4 : 1) - vis.current) * fade;
    const t = reduced ? 0 : state.clock.elapsedTime;
    if (inner.current) {
      inner.current.position.y = h * 0.2 + Math.sin(t * 0.8 + spot.x) * 0.02;
      // Lo visible se levanta, pero solo la zona fija de abajo recibe el cursor; se repasa de vez en cuando porque el
      // emblema y los iconos cargan después
      frame.current += 1;
      if (frame.current % 30 === 1) {
        inner.current.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
            object.raycast = () => null;
          }
        });
      }
    }
    if (glowMat.current)
      glowMat.current.opacity +=
        ((dim ? 0.12 : 0.3) + h * 0.35 - glowMat.current.opacity) * fade;
  });

  // Los juegos, repartidos por un anillo alrededor del centro; con muchos, las placas se escalonan en altura
  const ringRadius = R * 0.87;

  return (
    <group
      position={[spot.x, 0, spot.z]}
      onPointerOver={() => {
        target.current = 1;
        onHover(saga.slug);
      }}
      onPointerOut={() => {
        target.current = 0;
        onHover(null);
      }}
      onClick={(event) => {
        event.stopPropagation();
        onTap(saga.slug);
      }}
    >
      {/* Zona de cursor fija: no se mueve con el territorio */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <planeGeometry args={[W, D]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Resplandor del color de la saga sobre la mesa */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[W * 1.5, D * 1.5]} />
        <meshBasicMaterial
          ref={glowMat}
          map={glow}
          color={saga.accent}
          transparent
          opacity={0.3}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <group ref={inner}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.062, 0]}>
          <planeGeometry args={[W * 0.985, D * 0.985]} />
          <meshStandardMaterial
            map={ground}
            alphaMap={feather}
            transparent
            depthWrite={false}
            roughness={0.85}
          />
        </mesh>
        <MapStage
          id={saga.id}
          maps={saga.maps ?? []}
          R={R}
          accent={saga.accent}
          hover={hover}
          reduced={reduced}
          stage={stage}
        />
        <group position={[0, 0.062, 0]} scale={R / 3}>
          <ZoneDecor id={saga.id} />
        </group>
        {/* Escaramuza en miniatura en la parte delantera del territorio */}
        <group
          position={[0, 0.062, scenes ? 0 : 0.3 * (R / 1.45)]}
          scale={scenes ? R * 0.92 : (R / 1.45) * 1.45}
        >
          {scenes ? (
            live && (
              <SceneAction
                scenes={scenes}
                index={live.index}
                next={live.next}
                reduced={reduced}
                onReady={setReady}
              />
            )
          ) : (
            <Action id={saga.id} reduced={reduced} />
          )}
        </group>
        {loading && (
          <Billboard position={[0, R * 0.5, 0]}>
            <mesh raycast={() => null}>
              <planeGeometry args={[R * 1.5, R * 0.17]} />
              <meshBasicMaterial
                map={loadingMap}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </Billboard>
        )}
        {/* Haz holográfico del emblema y luz de color sobre el territorio */}
        <mesh position={[0, 0.062 + R * 0.45, 0]} raycast={() => null}>
          <cylinderGeometry args={[0.02, R * 0.3, R * 0.9, 24, 1, true]} />
          <meshBasicMaterial
            color={saga.accent}
            transparent
            opacity={0.07}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <StopLight
          position={[0, 1.3, 0.3]}
          intensity={1.6}
          distance={4}
          color={saga.accent}
        />
        {/* Emblema de la saga flotando sobre el centro */}
        <Billboard position={[0, saga.logo ? R * 0.8 : R * 0.55, -R * 1.05]}>
          {saga.logo ? (
            <>
              {saga.logo.plate && (
                <mesh
                  raycast={() => null}
                  renderOrder={4}
                  position={[0, 0, -0.03]}
                >
                  <planeGeometry
                    args={[
                      R * 1.5 * (saga.logo.scale ?? 1) * 1.05,
                      R * 1.5 * (saga.logo.scale ?? 1) * saga.logo.aspect +
                        R * 0.06,
                    ]}
                  />
                  <meshBasicMaterial
                    color={saga.logo.plate}
                    transparent
                    opacity={0.88}
                    depthTest
                    toneMapped={false}
                  />
                </mesh>
              )}
              <Emblem
                src={saga.logo.src}
                color="#ffffff"
                size={R * 1.5 * (saga.logo.scale ?? 1)}
                aspect={saga.logo.aspect}
                original={saga.logo.original}
                depthTest
              />
            </>
          ) : (
            <Emblem
              src={saga.emblem}
              color="#ffffff"
              size={R * 0.7}
              depthTest
            />
          )}
        </Billboard>
        {saga.games.map((game, i) => {
          const ang = (i / count) * Math.PI * 2 - Math.PI / 2;
          return (
            <GameNode
              key={game.name}
              game={game}
              fallback={saga.emblem}
              accent={saga.accent}
              position={[
                Math.cos(ang) * ringRadius,
                0.06,
                Math.sin(ang) * ringRadius,
              ]}
              radius={tokenRadius}
              hover={hover}
              vis={vis}
              stagger={count > 5 && i % 2 === 1}
            />
          );
        })}
      </group>
      {/* Rótulo fijo del territorio, en el borde delantero de la mesa */}
      <Billboard position={[0, 0.16, D / 2 - 0.3]}>
        <mesh raycast={() => null}>
          <planeGeometry args={[R * 1.9, R * 0.36]} />
          <meshBasicMaterial
            map={nameMap}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </Billboard>
    </group>
  );
}

// Parcela vacía del mapa: sitio reservado para un universo que todavía no existe
function FuturePlot({ spot, label }: { spot: Spot; label: THREE.Texture }) {
  const [W] = zoneSize(spot.r);
  return (
    <group position={[spot.x, 0, spot.z]}>
      <Billboard position={[0, 0.9, 0]}>
        <mesh raycast={() => null}>
          <planeGeometry args={[W * 0.5, 0.5]} />
          <meshBasicMaterial
            map={label}
            transparent
            opacity={0.6}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </Billboard>
    </group>
  );
}

export function SagasStop({
  sagas,
  glow,
  portrait,
  reduced,
  focus,
  onFocus,
  onOpen,
}: {
  sagas: SagaWorldData[];
  glow: THREE.Texture;
  portrait: boolean;
  reduced: boolean;
  // Universo al que apunta la cámara (lo elige el selector del HUD o un toque en el mapa); sin él se ve la mesa entera
  focus: string | null;
  onFocus: (slug: string | null) => void;
  onOpen: (slug: string) => void;
}) {
  // Memoizado: si cambiara en cada render, las zonas también y el terreno se regeneraría al elegir un universo
  const layout = useMemo(() => mapLayout(portrait), [portrait]);
  const futureLabel = useMemo(() => makeName("Próximamente", "#8a93a6"), []);
  useEffect(() => () => futureLabel.dispose(), [futureLabel]);
  // La mesa es enorme y la cámara la ve entera de lejos; su centro depende de la disposición
  const [mw, md] = portrait ? [13, 25] : [52, 30];
  const tx = 0;
  const tz = portrait ? 2 : 0;
  // En vertical la mesa es más ancha que el mapa (13): hacen falta unas 1,8 unidades de margen para la escala de coordenadas
  const [tw, td] = portrait ? [16.6, 29] : [60, 36];
  const zones = useMemo<Zone[]>(
    () =>
      [
        ...Object.entries(layout.spots).map(([id, spot]) => ({ id, spot })),
        ...FUTURE_PLOTS[portrait ? "portrait" : "desktop"].map((spot) => ({
          id: "",
          spot,
        })),
      ].map(({ id, spot }) => {
        const [w, d] = zoneSize(spot.r);
        // Los universos futuros son islas pequeñas y grises
        // El terreno está en un grupo desplazado (tx, tz): sus zonas van en coordenadas locales de ese grupo
        if (id === "")
          return {
            x: spot.x - tx,
            z: spot.z - tz,
            w: w * 0.35,
            d: d * 0.35,
            tint: "#4a5160",
            ghost: true,
          };
        return { x: spot.x - tx, z: spot.z - tz, w, d, tint: BIOME[id] };
      }),
    [layout, portrait, tx, tz],
  );
  const roads = useMemo<[Zone, Zone][]>(() => {
    const spot = (id: string) => {
      const sp = layout.spots[id];
      const [w, d] = zoneSize(sp.r);
      return { x: sp.x - tx, z: sp.z - tz, w, d };
    };
    const hl = spot("half-life");
    return ["portal", "team-fortress", "counter-strike", "left-4-dead"].map(
      (id) => [hl, spot(id)],
    );
  }, [layout, tx, tz]);
  const fallbackSpots = Object.values(layout.spots);
  // Un toque o clic en un territorio lleva allí la cámara; si ya está elegido, entra al universo
  const tap = (slug: string) => {
    if (focus === slug) onOpen(slug);
    else onFocus(slug);
  };
  const active = sagas.find((s) => s.slug === focus || s.id === focus) ?? null;
  const activeSpot = active
    ? (layout.spots[active.id] ?? fallbackSpots[sagas.indexOf(active)])
    : null;

  // La cámara de la escena se acerca al territorio elegido
  const focusX = activeSpot?.x ?? 0;
  const focusZ = activeSpot?.z ?? 0;
  const hasActive = activeSpot !== null;
  useEffect(() => {
    if (hasActive) {
      mapFocus.x = focusX;
      mapFocus.z = focusZ;
    }
    mapFocus.target = hasActive ? 1 : 0;
  }, [hasActive, focusX, focusZ]);
  useEffect(
    () => () => {
      mapFocus.target = 0;
    },
    [],
  );

  return (
    <group>
      {/* Cielo, estrellas y nebulosas alrededor de la mesa, teñidos por el territorio activo */}
      <Cosmos
        glow={glow}
        accent={active ? active.accent : null}
        reduced={reduced}
      />
      {/* La mesa-mapa: carta náutica con marco de latón, peana y resplandor */}
      <MapTable tx={tx} tz={tz} tw={tw} td={td} mw={mw} md={md} glow={glow} />
      {/* El mapa en relieve, sobre la mesa */}
      <group position={[tx, 0, tz]}>
        <MapTerrain width={mw} depth={md} zones={zones} roads={roads} />
      </group>
      {FUTURE_PLOTS[portrait ? "portrait" : "desktop"].map((spot) => (
        <FuturePlot
          key={`${spot.x}${spot.z}`}
          spot={spot}
          label={futureLabel}
        />
      ))}
      {sagas.map((saga, i) => (
        <Territory
          key={saga.id}
          saga={saga}
          glow={glow}
          spot={
            layout.spots[saga.id] ?? fallbackSpots[i % fallbackSpots.length]
          }
          reduced={reduced}
          selected={focus === saga.id || focus === saga.slug}
          dim={active !== null && active.id !== saga.id}
          onTap={tap}
          onHover={() => {}}
        />
      ))}
      <Sparkles />
    </group>
  );
}
