"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import {
  Bolts,
  PipeLeak,
  PipeValve,
  ScorchMark,
  Steam,
  makeWallMaps,
  ringBolts,
  usePipeMaps,
  type Bolt,
  type Vent,
} from "./valve-parts";
import { CORNER_X, WALL_Z } from "./valve-wall";
import { StopLight } from "./valve-light-pool";

// Pasillo por el que avanza el mundo: empieza en la esquina de la pared, entre el lado del bloque (x = CORNER_X) y una
// pared opuesta, con el suelo, el techo, tuberías atornilladas a lo largo, lámparas y vapor
export const OPPOSITE_X = -22;
const FLOOR_Y = -4.4;
const CEILING_Y = 5.4;
const START_Z = WALL_Z; // donde empieza el lado del bloque
// Sigue mucho más allá de la última parada y se pierde en la niebla: la fábrica no se acaba a la vista
const END_Z = -156;
const LENGTH = START_Z - END_Z;
const PIPE_X = CORNER_X - 0.25;
const PIPE_HEIGHTS = [2.6, -2.5];
const FLANGE_STEP = 9;
// Bocas reventadas de la tubería alta a lo largo del pasillo
const LEAK_Z = [-27, -52];

type CorridorProps = {
  reduced: boolean;
};

// Muchas cajas iguales en una sola llamada de dibujo: cada fila es [x, y, z, ancho, alto, fondo]
function Instanced({
  boxes,
  children,
}: {
  boxes: number[][];
  children: ReactNode;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3();
    const none = new THREE.Quaternion();
    boxes.forEach(([x, y, at, w, h, d], index) => {
      matrix.compose(position.set(x, y, at), none, scale.set(w, h, d));
      target.setMatrixAt(index, matrix);
    });
    target.instanceMatrix.needsUpdate = true;
    target.computeBoundingSphere();
  }, [boxes]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, boxes.length]}
      raycast={() => null}
    >
      <boxGeometry />
      {children}
    </instancedMesh>
  );
}

// Pórticos de la nave: dos pilares con alas y una viga de techo en cada tramo, con su placa de anclaje. Una sola malla
// por pieza (instanciada) para que alargar el pasillo no cueste
function Girders({ z }: { z: number[] }) {
  const boxes = useMemo(() => {
    const middle = (CORNER_X + OPPOSITE_X) / 2;
    const span = CORNER_X - OPPOSITE_X;
    return z.flatMap((at) => {
      const x = at - FLANGE_STEP / 2;
      const columns = [CORNER_X - 0.12, OPPOSITE_X + 0.12].flatMap((wall) => [
        // alma y dos alas del perfil en H
        [wall, 0.5, x, 0.14, 9.8, 0.5],
        [wall, 0.5, x + 0.28, 0.42, 9.8, 0.09],
        [wall, 0.5, x - 0.28, 0.42, 9.8, 0.09],
        [wall, FLOOR_Y + 0.12, x, 0.7, 0.22, 0.95],
      ]);
      return [
        ...columns,
        [middle, CEILING_Y - 0.28, x, span, 0.5, 0.14],
        [middle, CEILING_Y - 0.06, x, span, 0.09, 0.5],
        [middle, CEILING_Y - 0.52, x, span, 0.09, 0.5],
      ];
    });
  }, [z]);
  // Un piloto por pilar: se ven a lo lejos sin añadir luces
  const pilots = useMemo(
    () =>
      z.flatMap((at) =>
        [CORNER_X - 0.24, OPPOSITE_X + 0.24].map((wall) => [
          wall,
          1.4,
          at - FLANGE_STEP / 2,
          0.08,
          0.55,
          0.12,
        ]),
      ),
    [z],
  );

  return (
    <>
      <Instanced boxes={boxes}>
        <meshStandardMaterial
          color="#4a525b"
          metalness={0.6}
          roughness={0.45}
        />
      </Instanced>
      <Instanced boxes={pilots}>
        <meshBasicMaterial color="#ffb257" />
      </Instanced>
    </>
  );
}

export function ValveCorridor({ reduced }: CorridorProps) {
  const sideMap = useMemo(() => makeWallMaps(LENGTH / 13, 2), []);
  const farMap = useMemo(() => makeWallMaps(LENGTH / 13, 2), []);
  const pipeMaps = usePipeMaps(LENGTH);
  const travelingLight = useRef<THREE.PointLight>(null);
  const flangeZ = useMemo(
    () =>
      Array.from(
        { length: Math.floor(LENGTH / FLANGE_STEP) - 1 },
        (_, i) => START_Z - 6 - i * FLANGE_STEP,
      ),
    [],
  );

  useEffect(() => {
    return () => {
      sideMap.map.dispose();
      farMap.map.dispose();
    };
  }, [sideMap, farMap]);
  useEffect(
    () => () => {
      pipeMaps.map.dispose();
    },
    [pipeMaps],
  );

  const bolts = useMemo<Bolt[]>(
    () =>
      PIPE_HEIGHTS.flatMap((y) =>
        flangeZ.flatMap((z) => [
          ...ringBolts([PIPE_X, y, z], 0.33, 8, "z", 0.09),
          ...ringBolts([PIPE_X, y, z], 0.33, 8, "z", -0.09),
        ]),
      ),
    [flangeZ],
  );

  const vents = useMemo<Vent[]>(
    () => [
      // Fugas en las bridas de la tubería alta, hacia el pasillo
      ...flangeZ
        .filter((_, i) => i % 2 === 0)
        .map<Vent>((z) => ({
          p: [PIPE_X - 0.4, PIPE_HEIGHTS[0] + 0.25, z],
          d: [-0.35, 1, 0],
          count: 3,
          size: 1,
        })),
      // Bocas reventadas: chorros a presión hacia el pasillo
      ...LEAK_Z.map<Vent>((z) => ({
        p: [PIPE_X - 0.5, PIPE_HEIGHTS[0] + 0.05, z],
        d: [-1, 0.2, 0.05],
        count: 11,
        size: 1.2,
        speed: 1.3,
        jet: true,
      })),
      // Rejillas del suelo: columnas de vapor que suben
      ...flangeZ
        .filter((_, i) => i % 3 === 1)
        .map<Vent>((z) => ({
          p: [-14 + (z % 3), FLOOR_Y + 0.2, z],
          d: [0, 1, 0],
          count: 4,
          size: 1.4,
          speed: 0.9,
        })),
    ],
    [flangeZ],
  );

  // La luz del pasillo acompaña a la cámara: una sola luz de punto en vez de una por parada
  // La luz acompaña a la cámara real (no al destino del scroll): una sola luz de punto en vez de una por parada
  useFrame((state) => {
    if (travelingLight.current) {
      travelingLight.current.position.z = state.camera.position.z - 4;
    }
  });

  const lamps = Array.from(
    { length: Math.floor((LENGTH - 10) / 12) },
    (_, i) => START_Z - 10 - i * 12,
  );
  const centerZ = (START_Z + END_Z) / 2;

  return (
    <group>
      {/* Lado del bloque (pared con la que gira la pared frontal), vista desde el pasillo */}
      <mesh
        position={[CORNER_X, 0, centerZ]}
        rotation={[0, -Math.PI / 2, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[LENGTH, 19]} />
        <meshLambertMaterial map={sideMap.map} />
      </mesh>
      {/* Pared opuesta, que arranca antes: el pasillo se abre a una sala al principio */}
      <mesh
        position={[OPPOSITE_X, 0, (START_Z + 14 + END_Z) / 2]}
        rotation={[0, Math.PI / 2, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[LENGTH + 14, 19]} />
        <meshLambertMaterial map={farMap.map} />
      </mesh>
      {/* Suelo y techo */}
      <mesh
        position={[
          (CORNER_X + OPPOSITE_X) / 2,
          FLOOR_Y,
          (START_Z + 14 + END_Z) / 2,
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[CORNER_X - OPPOSITE_X, LENGTH + 14]} />
        <meshStandardMaterial color="#1a1b1c" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh
        position={[
          (CORNER_X + OPPOSITE_X) / 2,
          CEILING_Y,
          (START_Z + 14 + END_Z) / 2,
        ]}
        rotation={[Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[CORNER_X - OPPOSITE_X, LENGTH + 14]} />
        <meshStandardMaterial color="#141516" roughness={0.9} />
      </mesh>
      {/* Franjas de peligro a lo largo del suelo, junto a las paredes */}
      {[CORNER_X - 0.8, OPPOSITE_X + 0.8].map((x) => (
        <mesh
          key={x}
          position={[x, FLOOR_Y + 0.01, (START_Z + END_Z) / 2]}
          raycast={() => null}
        >
          <boxGeometry args={[0.35, 0.02, LENGTH]} />
          <meshStandardMaterial
            color="#f39a2e"
            emissive="#f39a2e"
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}

      {/* Tuberías a lo largo del lado del bloque, con codos, bridas y tornillos */}
      {PIPE_HEIGHTS.map((y) => (
        <group key={y}>
          <mesh
            position={[PIPE_X, y, (START_Z + END_Z) / 2]}
            rotation={[Math.PI / 2, 0, 0]}
            raycast={() => null}
          >
            <cylinderGeometry args={[0.26, 0.26, LENGTH, 24]} />
            <meshStandardMaterial
              color="#7a6350"
              map={pipeMaps.map}
              metalness={0.7}
              roughness={0.5}
            />
          </mesh>
          {flangeZ.map((z) => (
            <mesh
              key={z}
              position={[PIPE_X, y, z]}
              rotation={[Math.PI / 2, 0, 0]}
              raycast={() => null}
            >
              <cylinderGeometry args={[0.42, 0.42, 0.16, 24]} />
              <meshStandardMaterial
                color="#6e5a4a"
                metalness={0.8}
                roughness={0.4}
              />
            </mesh>
          ))}
        </group>
      ))}
      <Bolts bolts={bolts} />
      {flangeZ
        .filter((_, i) => i % 4 === 2)
        .map((z) => (
          <PipeValve
            key={z}
            position={[PIPE_X - 0.1, PIPE_HEIGHTS[1] + 0.27, z + 3]}
            axis="x"
          />
        ))}

      <Girders z={flangeZ} />
      {/* Tuberías de la pared de enfrente: dan fondo al lado que se ve a lo lejos */}
      {[3.6, 1.1, -3].map((y, index) => (
        <mesh
          key={y}
          position={[OPPOSITE_X + 0.45, y, (START_Z + END_Z) / 2]}
          rotation={[Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <cylinderGeometry
            args={[0.34 - index * 0.07, 0.34 - index * 0.07, LENGTH, 16]}
          />
          <meshStandardMaterial
            color="#4d4038"
            map={pipeMaps.map}
            metalness={0.7}
            roughness={0.55}
          />
        </mesh>
      ))}

      <Steam vents={vents} reduced={reduced} />
      {LEAK_Z.map((z) => (
        <group key={z}>
          <ScorchMark
            position={[CORNER_X - 0.03, PIPE_HEIGHTS[0] + 0.05, z]}
            width={2.8}
            rotationY={-Math.PI / 2}
          />
          <PipeLeak
            position={[PIPE_X - 0.25, PIPE_HEIGHTS[0] + 0.05, z]}
            normal={[-1, 0.1, 0]}
            size={1.1}
          />
        </group>
      ))}

      {/* Lámparas del techo */}
      {lamps.map((z) => (
        <mesh
          key={z}
          position={[-14, CEILING_Y - 0.15, z]}
          raycast={() => null}
        >
          <boxGeometry args={[2.6, 0.12, 0.5]} />
          <meshStandardMaterial
            color="#3a2e1c"
            emissive="#ffd9a0"
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}
      <StopLight
        ref={travelingLight}
        position={[-14, 3.2, 0]}
        intensity={95}
        distance={26}
        color="#ffd9a0"
      />
    </group>
  );
}
