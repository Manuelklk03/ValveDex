"use client";

import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { Stars, makeGlowTexture } from "@/components/ui/space-parts";
import { ValveCorridor } from "./valve-corridor";
import { HardwareStop } from "./valve-hardware-stop";
import { PeopleStop, type StationPerson } from "./valve-people-stop";
import { HistoryScroll, type HistoryLine } from "./valve-history-scroll";
import {
  SagasStop,
  mapFocus,
  mapLayout,
  type SagaWorldData,
} from "./valve-sagas-stop";
import { SteamStop } from "./valve-steam-stop";
import { ValveWall } from "./valve-wall";

export type StationSaga = SagaWorldData;

type SceneProps = {
  sagas: StationSaga[];
  // Posición de la cámara como índice fraccionario de parada: la fija el scroll
  target: MutableRefObject<number>;
  entering: MutableRefObject<boolean>;
  reduced: boolean;
  onSelect: (stop: number) => void;
  // Pulsar la válvula de la pared: entrar al mundo
  onStart: () => void;
  // El pergamino de la parada Historia: los párrafos que se escriben y el aviso de cuál va
  historyLines: HistoryLine[];
  onHistoryLine: (index: number) => void;
  // El personal de Valve de la parada Personal
  people: StationPerson[];
  // Imagen real del retablo de la parada Personal, si está en public/
  portraitSrc?: string;
  // Abre la ficha de una persona
  onPerson: (slug: string) => void;
  // Época de Steam al frente, cuándo se eligió por última vez y cómo cambiarla
  steamEra: number;
  steamPicked: MutableRefObject<number>;
  onSteamAuto: (index: number) => void;
  onSteamPick: (index: number) => void;
  // Abre el universo de una saga
  onSaga: (slug: string) => void;
  // Universo al que apunta la cámara de la mesa-mapa (null: se ve entera)
  focus: string | null;
  onFocus: (slug: string | null) => void;
};

// Paradas del viaje: 0 pared con la válvula, 1 Historia, 2 Personal, 3 Hardware, 4 Steam y 5 las sagas
const STOP_COUNT = 6;
const GAP = 15;
// Las salas están en un pasillo que arranca a la izquierda de la pared de la portada: desplazamiento en x desde la parada 1
const SHIFT = -14;

function stopPosition(index: number, portrait: boolean) {
  return new THREE.Vector3(
    (portrait ? 0 : index === 5 ? 4.3 : 2.4) + (index >= 1 ? SHIFT : 0),
    portrait ? 1 : Math.sin(index * 1.9) * 0.3,
    // La mesa de los universos está lejos del pasillo: se llega a ella con un largo zoom desde Steam y no choca con nada
    -index * GAP - (index === 5 ? 130 : 0),
  );
}

// Zona pulsable de una parada: lleva el cursor de puntero y avisa de qué parada se ha elegido
function Hit({
  stop,
  onSelect,
  children,
}: {
  stop: number;
  onSelect: (stop: number) => void;
  children: ReactNode;
}) {
  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  return (
    <group
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onSelect(stop);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
      }}
    >
      {children}
    </group>
  );
}

// Cámara: avanza de una parada a otra con suavizado, se inclina con el cursor y, al entrar en una sala, se lanza hacia ella
function Rig({
  target,
  entering,
  reduced,
  onNear,
  onMap,
}: Pick<SceneProps, "target" | "entering" | "reduced"> & {
  onNear: (stop: number) => void;
  onMap: (visible: boolean) => void;
}) {
  const mapOn = useRef(false);
  const size = useThree((state) => state.size);
  const portrait = size.width / size.height < 1;
  const current = useRef(0);
  const dolly = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const near = useRef(-1);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const goal = target.current;
    current.current = reduced
      ? goal
      : current.current +
        (goal - current.current) * (1 - Math.exp(-3.2 * delta));
    dolly.current =
      entering.current && !reduced
        ? Math.min(dolly.current + delta * 1.8, 1)
        : Math.max(dolly.current - delta * 2.5, 0);

    const i = Math.min(Math.floor(current.current), STOP_COUNT - 1);
    const next = Math.min(i + 1, STOP_COUNT - 1);
    const f = current.current - i;
    const eased = f * f * (3 - 2 * f);
    const focus = stopPosition(i, portrait).lerp(
      stopPosition(next, portrait),
      eased,
    );

    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    const lift = dolly.current * dolly.current * (3 - 2 * dolly.current);

    // De la pared al pasillo la cámara dobla la esquina: primero se desplaza a la izquierda y después avanza de frente
    const c = current.current;
    const startX = portrait ? 0 : -0.2;
    const hallX = SHIFT + startX;
    let camX = hallX;
    let camZ = focus.z + 7.4;
    if (c < 1) {
      const u = c * c * (3 - 2 * c);
      const v = 1 - u;
      camX = startX * v * v + hallX * (1 - v * v);
      camZ =
        stopPosition(0, portrait).z * (1 - u * u) +
        stopPosition(1, portrait).z * u * u +
        7.4;
    }
    // La mirada se queda algo por delante del objeto para dejar sitio al texto
    const lookX = (stop: number) => {
      const x = stopPosition(stop, portrait).x;
      const base = stop >= 1 ? SHIFT : 0;
      return portrait ? x : base + (x - base) * 0.6;
    };

    camPos.set(
      camX + (portrait ? px * 0.4 : px * 0.7),
      focus.y * 0.4 + (portrait ? 1.3 : 0.3) + py * 0.35,
      camZ - lift * 5.6,
    );
    look.set(lookX(i) + (lookX(next) - lookX(i)) * eased, focus.y, focus.z);

    // Al llegar a la parada de los universos la cámara sube sobre la mesa-mapa y mira hacia abajo; con un territorio
    // activo se acerca a él
    const mapK =
      c > 4 ? Math.min(c - 4, 1) ** 2 * (3 - 2 * Math.min(c - 4, 1)) : 0;
    mapFocus.k +=
      (mapFocus.target - mapFocus.k) * (reduced ? 1 : 1 - Math.exp(-4 * delta));
    if (mapK > 0) {
      const layout = mapLayout(portrait);
      const p5 = stopPosition(5, portrait);
      const fk = mapFocus.k * mapK;
      const lx = p5.x + layout.look[0] + (mapFocus.x - layout.look[0]) * fk;
      const lz = p5.z + layout.look[2] + (mapFocus.z - layout.look[2]) * fk;
      camPos.set(
        camPos.x + (lx + px * 0.5 - camPos.x) * mapK,
        camPos.y + (p5.y + layout.height * (1 - 0.72 * fk) - camPos.y) * mapK,
        camPos.z + (lz + layout.back * (1 - 0.6 * fk) - camPos.z) * mapK,
      );
      look.set(
        look.x + (lx - look.x) * mapK,
        look.y + (p5.y + layout.look[1] - look.y) * mapK,
        look.z + (lz - look.z) * mapK,
      );
    }
    camera.position.copy(camPos);
    camera.lookAt(look);
    camera.fov = 48 + lift * 34;
    camera.updateProjectionMatrix();
    // Sobre la mesa la niebla del pasillo no debe apagar el mapa
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) {
      fog.near = 24 + mapK * 260;
      fog.far = 80 + mapK * 500;
    }

    // El mapa (el objeto más pesado) solo se dibuja cuando la cámara ya sube hacia él
    const seeMap = c > 4.02;
    if (seeMap !== mapOn.current) {
      mapOn.current = seeMap;
      onMap(seeMap);
    }

    // Qué paradas se dibujan lo decide la posición real de la cámara, no el destino del scroll
    const here = Math.round(current.current);
    if (here !== near.current) {
      near.current = here;
      onNear(here);
    }
  });

  return null;
}

function Scene({
  sagas,
  target,
  entering,
  reduced,
  onSelect,
  onStart,
  historyLines,
  onHistoryLine,
  people,
  portraitSrc,
  onPerson,
  steamEra,
  steamPicked,
  onSteamAuto,
  onSteamPick,
  onSaga,
  focus,
  onFocus,
}: SceneProps) {
  const size = useThree((state) => state.size);
  const portrait = size.width / size.height < 1;
  const glow = useMemo(() => makeGlowTexture(), []);
  const [near, setNear] = useState(0);
  const [mapOn, setMapOn] = useState(false);

  useEffect(() => () => glow.dispose(), [glow]);

  const at = (stop: number) => stopPosition(stop, portrait);
  const show = (stop: number) => Math.abs(stop - near) <= 1;

  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 24, 80]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[-5, 4, 6]} intensity={2.2} />
      <directionalLight position={[6, -2, 3]} intensity={0.7} color="#8fa8ff" />
      <Stars count={4200} />
      <Rig
        target={target}
        entering={entering}
        reduced={reduced}
        onNear={setNear}
        onMap={setMapOn}
      />
      <ValveCorridor reduced={reduced} />

      {near <= 1 && (
        <ValveWall
          target={target}
          reduced={reduced}
          portrait={portrait}
          onStart={onStart}
        />
      )}
      {near >= 1 && near <= 2 && (
        <group position={at(1)}>
          <Hit stop={1} onSelect={onSelect}>
            <HistoryScroll
              lines={historyLines}
              active={near === 1}
              reduced={reduced}
              onLine={onHistoryLine}
              lambdaSrc={sagas.find((saga) => saga.id === "half-life")?.emblem}
            />
          </Hit>
        </group>
      )}
      {near >= 2 && near <= 3 && (
        <group position={at(2)}>
          <Hit stop={2} onSelect={onSelect}>
            <PeopleStop
              people={people}
              portraitSrc={portraitSrc}
              onPerson={onPerson}
              reduced={reduced}
            />
          </Hit>
        </group>
      )}
      {show(3) && (
        <group position={at(3)}>
          <Hit stop={3} onSelect={onSelect}>
            <HardwareStop reduced={reduced} />
          </Hit>
        </group>
      )}
      {show(4) && (
        <group position={at(4)}>
          <Hit stop={4} onSelect={onSelect}>
            <SteamStop
              reduced={reduced}
              era={steamEra}
              lastPick={steamPicked}
              onAuto={onSteamAuto}
              onPick={onSteamPick}
            />
          </Hit>
        </group>
      )}
      {show(5) && (
        <group position={at(5)} visible={mapOn}>
          <Hit stop={5} onSelect={onSelect}>
            <SagasStop
              sagas={sagas}
              glow={glow}
              portrait={portrait}
              reduced={reduced}
              focus={focus}
              onFocus={onFocus}
              onOpen={onSaga}
            />
          </Hit>
        </group>
      )}
    </>
  );
}

// Escena 3D de la portada: la estación de Valve, con sus salas en línea y las sagas al fondo
export default function ValveStationScene(props: SceneProps) {
  // Resolución adaptativa: si los fotogramas bajan de lo razonable, se renderiza a 1×; si se recuperan, se vuelve a 1,5×
  const [dpr, setDpr] = useState(1.5);
  // En pantallas de alta densidad el antialias cuesta mucho y se nota poco; se decide una sola vez al crear el contexto
  const [antialias] = useState(() => window.devicePixelRatio < 1.5);
  return (
    <Canvas
      camera={{ fov: 48, near: 0.1, far: 200, position: [0, 0.3, 7] }}
      dpr={dpr}
      gl={{ antialias, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(1.5)}
      />
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
