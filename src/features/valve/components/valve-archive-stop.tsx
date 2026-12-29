"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { announceSagaHover, musicKeyFromPath } from "@/lib/saga-sound";
import { StopLight } from "./valve-light-pool";
import { Bolts, type Bolt } from "./valve-parts";
import { makeDrawerFront } from "./drawer-fronts";

export type ArchiveGame = {
  id: string;
  name: string;
  year: string;
  href: string;
  cover?: string;
};

export type ArchiveSaga = {
  id: string;
  slug: string;
  name: string;
  accent: string;
  // Alto entre ancho del logotipo; `original: false` es un logotipo negro que se pinta en claro
  logo?: { src: string; aspect: number; original: boolean };
  games: ArchiveGame[];
};

const WIDTH = 3.2;
const DRAWER = 0.82;
const DEPTH = 1.5;
const PULL = 0.65;
// Hueco que abren los cajones de debajo del abierto, para que se puedan seguir pulsando
const GAP = 0.22;
// Las portadas no salen del mueble: más a la izquierda quedaban bajo la columna de texto y no se podían pulsar
const COVER_SPAN = 3;
const STEEL = "#39414b";
const STEEL_DARK = "#232a33";

type Vec3 = [number, number, number];

function Panel({
  size,
  position,
  color = STEEL,
}: {
  size: Vec3;
  position: Vec3;
  color?: string;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={0.55} roughness={0.5} />
    </mesh>
  );
}

// Tarjetero del cajón: el nombre de la saga escrito en una cartulina con la pestaña de su color
function makePlate(name: string, accent: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#e9e1cd";
  g.fillRect(0, 0, 512, 96);
  g.fillStyle = accent;
  g.fillRect(0, 0, 22, 96);
  g.fillStyle = "#1b1916";
  g.font = "700 40px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(name.toUpperCase(), 267, 50, 450);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Portada de pie dentro del cajón abierto; sube al abrirlo y crece al pasar el puntero
function Cover({
  src,
  width,
  x,
  reduced,
  onPick,
  href,
}: {
  href: string;
  src: string;
  width: number;
  x: number;
  reduced: boolean;
  onPick: () => void;
}) {
  const texture = useTexture(src, (loaded) => {
    loaded.colorSpace = THREE.SRGBColorSpace;
  });
  const mesh = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const height = width * 1.5;
  const rest = DRAWER / 2 + height / 2 + 0.08;

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const k = reduced ? 1 : 1 - Math.exp(-8 * delta);
    mesh.current.position.y += (rest - mesh.current.position.y) * k;
    const scale = hover ? 1.14 : 1;
    mesh.current.scale.setScalar(
      mesh.current.scale.x + (scale - mesh.current.scale.x) * k,
    );
  });

  return (
    <>
      {/* Zona sensible fija: la portada crece y sube, pero lo que se pulsa no se mueve */}
      <mesh
        position={[x, rest, 0.06]}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onPick();
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHover(true);
          announceSagaHover(musicKeyFromPath(href));
        }}
        onPointerOut={() => setHover(false)}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={mesh} position={[x, reduced ? rest : 0, -0.1]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </>
  );
}
function coverWidth(count: number) {
  return Math.min(0.7, COVER_SPAN / Math.max(count, 1) - 0.05);
}

function Drawer({
  saga,
  y,
  open,
  shifted,
  reduced,
  onToggle,
  onGame,
}: {
  saga: ArchiveSaga;
  y: number;
  open: boolean;
  shifted: boolean;
  reduced: boolean;
  onToggle: () => void;
  onGame: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const [hover, setHover] = useState(false);
  const plate = useMemo(() => makePlate(saga.name, saga.accent), [saga]);
  useEffect(() => () => plate.dispose(), [plate]);
  const front = useMemo(() => makeDrawerFront(saga.slug), [saga.slug]);
  useEffect(() => () => front.dispose(), [front]);

  useFrame((_, delta) => {
    if (!group.current) return;
    const goal = open ? PULL : hover ? 0.14 : 0;
    const { position } = group.current;
    const fall = shifted ? -GAP : 0;
    if (reduced) {
      position.set(0, fall, goal);
      return;
    }
    // Muelle poco amortiguado: el cajón se pasa un pelo al salir y asienta, como sobre guías
    const dt = Math.min(delta, 1 / 30);
    speed.current += ((goal - position.z) * 120 - speed.current * 16) * dt;
    position.z += speed.current * dt;
    position.y += (fall - position.y) * (1 - Math.exp(-10 * dt));
  });

  const covers = saga.games.filter((game) => game.cover);
  const width = coverWidth(covers.length);

  return (
    <group position={[0, y, 0]}>
      <group ref={group}>
        <group
          onClick={(event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            onToggle();
          }}
          onPointerOver={() => {
            setHover(true);
          }}
          onPointerOut={() => {
            setHover(false);
          }}
        >
          <Panel
            size={[WIDTH - 0.08, DRAWER - 0.06, 0.1]}
            position={[0, 0, 0]}
            color={open ? "#20262e" : hover ? "#4b5663" : STEEL}
          />
          {/* El frente de su saga; al pasar el puntero se ilumina */}
          <mesh position={[0, 0, 0.053]}>
            <planeGeometry args={[WIDTH - 0.14, DRAWER - 0.1]} />
            <meshStandardMaterial
              map={front}
              emissiveMap={front}
              emissive="#ffffff"
              emissiveIntensity={open ? 0.1 : hover ? 0.5 : 0.22}
              roughness={0.6}
              metalness={0.25}
            />
          </mesh>
          {open && saga.logo ? (
            <Suspense fallback={null}>
              {/* Placa oscura: el logotipo claro se lee sobre cualquier frente */}
              <mesh position={[0, 0.12, 0.058]}>
                <planeGeometry args={[2.4, 0.46]} />
                <meshBasicMaterial color="#12161b" toneMapped={false} />
              </mesh>
              <Logo logo={saga.logo} />
            </Suspense>
          ) : (
            <mesh position={[0, 0.12, 0.061]}>
              <planeGeometry args={[1.5, 0.28]} />
              <meshBasicMaterial map={plate} toneMapped={false} />
            </mesh>
          )}
          {/* Tirador */}
          <Panel
            size={[0.7, 0.07, 0.07]}
            position={[0, -0.2, 0.13]}
            color="#c3c9d1"
          />
        </group>
        {/* Bandeja: fondo y costados, a la vista al sacar el cajón */}
        <Panel
          size={[WIDTH - 0.2, 0.04, DEPTH]}
          position={[0, -DRAWER / 2 + 0.08, -DEPTH / 2]}
          color={STEEL_DARK}
        />
        {[-1, 1].map((side) => (
          <Panel
            key={side}
            size={[0.04, DRAWER - 0.2, DEPTH]}
            position={[side * (WIDTH / 2 - 0.1), -0.02, -DEPTH / 2]}
            color={STEEL_DARK}
          />
        ))}
        {open && (
          <Suspense fallback={null}>
            {covers.map((game, i) => (
              <Cover
                key={game.id}
                src={game.cover!}
                width={width}
                x={(i - (covers.length - 1) / 2) * (width + 0.05)}
                reduced={reduced}
                href={game.href}
                onPick={() => onGame(game.id)}
              />
            ))}
          </Suspense>
        )}
      </group>
    </group>
  );
}

// El logotipo de la saga, en el frente del cajón abierto en lugar del tarjetero
function Logo({ logo }: { logo: NonNullable<ArchiveSaga["logo"]> }) {
  const texture = useTexture(logo.src);
  const map = useMemo(() => {
    const image = texture.image as HTMLImageElement;
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const g = canvas.getContext("2d")!;
    g.drawImage(image, 0, 0);
    if (!logo.original) {
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#f3efe6";
      g.fillRect(0, 0, canvas.width, canvas.height);
    }
    const next = new THREE.CanvasTexture(canvas);
    next.colorSpace = THREE.SRGBColorSpace;
    return next;
  }, [texture, logo.original]);
  useEffect(() => () => map.dispose(), [map]);

  const width = Math.min(2.2, 0.42 / logo.aspect);

  return (
    <mesh position={[0, 0.12, 0.062]}>
      <planeGeometry args={[width, width * logo.aspect]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  );
}

// Última parada de la portada: un archivero con un cajón por saga. El cajón elegido sale con las portadas de sus juegos
export function ArchiveStop({
  sagas,
  portrait,
  reduced,
  focus,
  onFocus,
  onGame,
}: {
  sagas: ArchiveSaga[];
  portrait: boolean;
  reduced: boolean;
  focus: string | null;
  onFocus: (slug: string | null) => void;
  onGame: (id: string) => void;
}) {
  const height = sagas.length * DRAWER;
  const active = sagas.find((saga) => saga.slug === focus);
  const openIndex = active ? sagas.indexOf(active) : sagas.length;
  // La música cambia al abrir un cajón, no al pasar el ratón; al cerrarlo sigue la que suena
  useEffect(() => announceSagaHover(focus), [focus]);
  const top = height / 2 + 0.05;
  const bottom = -top - GAP;
  // Remaches en las esquinas de los costados, como los de la pared del pasillo
  const bolts = useMemo<Bolt[]>(
    () =>
      [-1, 1].flatMap((side) =>
        [top, (top + bottom) / 2, bottom].map((boltY) => ({
          axis: "z" as const,
          p: [side * (WIDTH / 2 + 0.05), boltY, 0.02] as Vec3,
        })),
      ),
    [top, bottom],
  );

  return (
    <group position={[0, portrait ? 1.1 : -0.5, 0]} scale={portrait ? 0.6 : 1}>
      <StopLight
        position={[1.5, 2, 3]}
        color={active?.accent ?? "#f3efe6"}
        intensity={18}
        distance={12}
      />
      <Panel
        size={[WIDTH + 0.2, height + 0.2 + GAP, 0.1]}
        position={[0, -GAP / 2, -DEPTH - 0.05]}
        color={STEEL_DARK}
      />
      {[-1, 1].map((side) => (
        <Panel
          key={side}
          size={[0.1, height + 0.2 + GAP, DEPTH]}
          position={[side * (WIDTH / 2 + 0.05), -GAP / 2, -DEPTH / 2]}
        />
      ))}
      {[top, bottom].map((edge) => (
        <Panel
          key={edge}
          size={[WIDTH + 0.36, 0.12, DEPTH + 0.16]}
          position={[0, edge, -DEPTH / 2]}
        />
      ))}
      {/* Zócalo y franja de peligro, para que el mueble se apoye en el pasillo */}
      <Panel
        size={[WIDTH, 0.3, DEPTH - 0.1]}
        position={[0, bottom - 0.2, -DEPTH / 2]}
        color="#15191e"
      />
      <Panel
        size={[WIDTH + 0.36, 0.05, 0.04]}
        position={[0, bottom, 0.1]}
        color="#c8952f"
      />
      <Bolts bolts={bolts} />
      {sagas.map((saga, i) => (
        <Drawer
          key={saga.id}
          saga={saga}
          y={((sagas.length - 1) / 2 - i) * DRAWER}
          open={saga.slug === focus}
          shifted={i > openIndex}
          reduced={reduced}
          onToggle={() => onFocus(saga.slug === focus ? null : saga.slug)}
          onGame={onGame}
        />
      ))}
    </group>
  );
}
