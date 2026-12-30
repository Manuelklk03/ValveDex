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
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import * as THREE from "three";
import { Stars } from "@/components/ui/space-parts";
import { ValveCorridor } from "./valve-corridor";
import { HardwareStop } from "./valve-hardware-stop";
import { LightPool } from "./valve-light-pool";
import { PeopleStop, type StationPerson } from "./valve-people-stop";
import { HistoryScroll, type HistoryLine } from "./valve-history-scroll";
import { ArchiveStop, type ArchiveSaga } from "./valve-archive-stop";
import { SteamStop } from "./valve-steam-stop";
import { ValveWall } from "./valve-wall";

export type StationSaga = ArchiveSaga & { emblem: string };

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
  // Abre el juego de una portada del archivero
  onGame: (id: string) => void;
  // Saga con el cajón del archivero abierto (null: todos cerrados)
  focus: string | null;
  onFocus: (slug: string | null) => void;
};

// Paradas del viaje: 0 pared con la válvula, 1 Historia, 2 Personal, 3 Hardware, 4 Steam y 5 el archivero de sagas
const STOP_COUNT = 6;
const GAP = 15;
// Las salas están en un pasillo que arranca a la izquierda de la pared de la portada: desplazamiento en x desde la parada 1
const SHIFT = -14;

function stopPosition(index: number, portrait: boolean) {
  return new THREE.Vector3(
    (portrait ? 0 : 2.4) + (index >= 1 ? SHIFT : 0),
    portrait ? 1 : Math.sin(index * 1.9) * 0.3,
    -index * GAP,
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
}: Pick<SceneProps, "target" | "entering" | "reduced"> & {
  onNear: (stop: number) => void;
}) {
  const size = useThree((state) => state.size);
  const portrait = size.width / size.height < 1;
  const current = useRef(0);
  const dolly = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const camPos = useMemo(() => new THREE.Vector3(), []);
  const inside = useMemo(() => new THREE.Vector3(), []);
  const near = useRef(-1);

  useFrame((state, delta) => {
    const camera = state.camera as THREE.PerspectiveCamera;
    const goal = target.current;
    // Al volver a la página el reloj y el puntero pueden dar valores disparatados: la cámara no sale de su recorrido
    const step = THREE.MathUtils.clamp(delta || 0, 0, 0.1);
    current.current = THREE.MathUtils.clamp(
      reduced
        ? goal
        : current.current +
            (goal - current.current) * (1 - Math.exp(-3.2 * step)),
      0,
      STOP_COUNT - 1,
    );
    // En las cuatro salas (paradas 1 a 4) la cámara se mete en el objeto, más despacio para que se vea
    const stop = Math.round(current.current);
    const room = stop >= 1 && stop <= 4;
    dolly.current =
      entering.current && !reduced
        ? Math.min(dolly.current + step * (room ? 1.05 : 1.8), 1)
        : Math.max(dolly.current - step * 2.5, 0);

    const i = Math.min(Math.floor(current.current), STOP_COUNT - 1);
    const next = Math.min(i + 1, STOP_COUNT - 1);
    const f = current.current - i;
    const eased = f * f * (3 - 2 * f);
    const focus = stopPosition(i, portrait).lerp(
      stopPosition(next, portrait),
      eased,
    );

    // En el móvil el «puntero» es el dedo que hace scroll: seguirlo movía la cámara a tirones
    const sway = (v: number) =>
      reduced || portrait ? 0 : THREE.MathUtils.clamp(v || 0, -1, 1);
    const px = sway(state.pointer.x);
    const py = sway(state.pointer.y);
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
      // En vertical, un paso atrás para que la pieza respire
      camZ +
        (portrait ? 1.4 : 0) -
        (room || stop === STOP_COUNT - 1 ? 0 : lift * 5.6),
    );
    // En vertical se mira algo por debajo de la pieza: sube en la pantalla y deja la mitad de abajo al texto
    look.set(
      lookX(i) + (lookX(next) - lookX(i)) * eased,
      focus.y - (portrait ? 1.3 : 0),
      focus.z,
    );
    if (room && lift > 0) {
      const object = stopPosition(stop, portrait);
      camPos.lerp(inside.set(object.x, object.y, object.z + 1.6), lift);
      look.lerp(object, lift);
    }

    // Ante el archivero se avanza recto hacia donde ya se mira: sin abrir el campo de visión, que lo hacía parecer girar
    const straight = stop === STOP_COUNT - 1;
    if (straight) camPos.lerp(look, lift * 0.4);

    camera.position.copy(camPos);
    camera.lookAt(look);
    camera.fov = room ? 48 - lift * 10 : straight ? 48 : 48 + lift * 34;
    camera.updateProjectionMatrix();
    // Qué paradas se dibujan lo decide la posición real de la cámara, no el destino del scroll
    const here = Math.round(current.current);
    if (here !== near.current) {
      near.current = here;
      onNear(here);
    }
  });

  return null;
}

// Una parada se monta con tiempo y oculta, se compilan sus shaders sin bloquear y solo entonces se enseña: así el scroll
// no se encuentra con un tirón al llegar a ella. `mount` es la zona donde ya existe y `reveal` donde se ve; `delay`
// reparte los montajes para que no coincidan (si ya hay que verla, se monta sin esperar)
function Staged({
  position,
  mount,
  reveal,
  delay,
  reduced,
  children,
}: {
  position: THREE.Vector3;
  mount: boolean;
  reveal: boolean;
  delay: number;
  reduced: boolean;
  children: ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    // Solo la primera vez se espera: al volver a una parada ya conocida se monta en cuanto está a dos paradas
    if (!mount) return;
    const id = window.setTimeout(() => setArmed(true), delay);
    return () => window.clearTimeout(id);
  }, [mount, delay]);
  if (!mount || !(armed || reveal)) return null;
  return (
    <StagedBody position={position} reveal={reveal} reduced={reduced}>
      {children}
    </StagedBody>
  );
}

function StagedBody({
  position,
  reveal,
  reduced,
  children,
}: {
  position: THREE.Vector3;
  reveal: boolean;
  reduced: boolean;
  children: ReactNode;
}) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const group = useRef<THREE.Group>(null);
  const [ready, setReady] = useState(false);
  const pop = useRef<THREE.Group>(null);
  const progress = useRef(0);
  // Al aparecer, la parada crece desde abajo y se pasa un poco antes de asentarse, en lugar de encenderse de golpe
  useFrame((_, delta) => {
    if (!pop.current) return;
    if (!(ready && reveal)) progress.current = 0;
    else progress.current = Math.min(1, progress.current + delta / 0.6);
    const x = progress.current - 1;
    const k = reduced ? 1 : 1 + 2.7 * x ** 3 + 1.7 * x ** 2;
    pop.current.scale.setScalar(0.55 + 0.45 * k);
    pop.current.position.y = (k - 1) * 1.2;
  });
  useEffect(() => {
    const target = group.current;
    if (!target) return;
    let alive = true;
    const done = () => {
      if (alive) setReady(true);
    };
    // Si la compilación tarda demasiado se enseña igualmente
    const timeout = window.setTimeout(done, 2500);
    gl.compileAsync(target, camera, scene).then(done, done);
    return () => {
      alive = false;
      window.clearTimeout(timeout);
    };
  }, [gl, scene, camera]);
  // Si ya hay que verla y la compilación aún no ha terminado, se enseña igualmente a los 300 ms: mejor un pequeño tirón que
  // una parada vacía
  useEffect(() => {
    if (!reveal || ready) return;
    const id = window.setTimeout(() => setReady(true), 300);
    return () => window.clearTimeout(id);
  }, [reveal, ready]);
  return (
    <group ref={group} position={position} visible={ready && reveal}>
      <group ref={pop}>{children}</group>
    </group>
  );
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
  onGame,
  focus,
  onFocus,
}: SceneProps) {
  const size = useThree((state) => state.size);
  const portrait = size.width / size.height < 1;
  const [near, setNear] = useState(0);

  const at = (stop: number) => stopPosition(stop, portrait);
  const show = (stop: number) => Math.abs(stop - near) <= 1;

  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 24, 80]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[-5, 4, 6]} intensity={2.2} />
      <directionalLight position={[6, -2, 3]} intensity={0.7} color="#8fa8ff" />
      <Environment resolution={64} environmentIntensity={0.7}>
        <Lightformer
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 3, 1]}
          color="#ffe3bd"
          intensity={2.4}
        />
        <Lightformer
          position={[-7, 1, 4]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[2, 8, 1]}
          color="#9fb4ff"
          intensity={1.4}
        />
        <Lightformer
          position={[7, -1, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[1.5, 6, 1]}
          color="#ff9a6a"
          intensity={1.2}
        />
      </Environment>
      <Stars count={4200} />
      <LightPool />
      <Rig
        target={target}
        entering={entering}
        reduced={reduced}
        onNear={setNear}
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
      <Staged
        position={at(1)}
        mount={Math.abs(1 - near) <= 2}
        reveal={near >= 1 && near <= 2}
        delay={1200}
        reduced={reduced}
      >
        <Hit stop={1} onSelect={onSelect}>
          <HistoryScroll
            lines={historyLines}
            active={near === 1}
            reduced={reduced}
            onLine={onHistoryLine}
            lambdaSrc={sagas.find((saga) => saga.id === "half-life")?.emblem}
          />
        </Hit>
      </Staged>
      <Staged
        position={at(2)}
        mount={Math.abs(2 - near) <= 2}
        reveal={near >= 2 && near <= 3}
        delay={2400}
        reduced={reduced}
      >
        <Hit stop={2} onSelect={onSelect}>
          <PeopleStop
            people={people}
            portraitSrc={portraitSrc}
            onPerson={onPerson}
            reduced={reduced}
          />
        </Hit>
      </Staged>
      <Staged
        position={at(3)}
        mount={Math.abs(3 - near) <= 2}
        reveal={show(3)}
        delay={600}
        reduced={reduced}
      >
        <Hit stop={3} onSelect={onSelect}>
          <HardwareStop reduced={reduced} />
        </Hit>
      </Staged>
      <Staged
        position={at(4)}
        mount={Math.abs(4 - near) <= 2}
        reveal={show(4)}
        delay={600}
        reduced={reduced}
      >
        <Hit stop={4} onSelect={onSelect}>
          <SteamStop
            reduced={reduced}
            era={steamEra}
            lastPick={steamPicked}
            onAuto={onSteamAuto}
            onPick={onSteamPick}
          />
        </Hit>
      </Staged>
      <Staged
        position={at(5)}
        mount={Math.abs(5 - near) <= 2}
        reveal={show(5)}
        delay={1000}
        reduced={reduced}
      >
        <Hit stop={5} onSelect={onSelect}>
          <ArchiveStop
            sagas={sagas}
            portrait={portrait}
            reduced={reduced}
            focus={focus}
            onFocus={onFocus}
            onGame={onGame}
          />
        </Hit>
      </Staged>
    </>
  );
}

// Escena 3D de la portada: la estación de Valve, con sus salas en línea y el archivero de sagas al fondo
export default function ValveStationScene(props: SceneProps) {
  // Resolución adaptativa: si los fotogramas bajan de lo razonable, se renderiza a 1×; si se recuperan, se vuelve a 1,5×
  // En el móvil se parte de hasta 2×: a 1× sobre una pantalla de densidad 3 la escena se ve pixelada
  const [[low, high]] = useState((): [number, number] =>
    window.matchMedia("(pointer: coarse)").matches
      ? [1.5, Math.min(window.devicePixelRatio, 2)]
      : [1, 1.5],
  );
  const [dpr, setDpr] = useState(high);
  // En pantallas de alta densidad de escritorio el antialias cuesta mucho y se nota poco; en el móvil hace falta. Se
  // decide una sola vez al crear el contexto
  const [antialias] = useState(() => window.devicePixelRatio < 1.5 || low > 1);
  return (
    <Canvas
      camera={{ fov: 48, near: 0.1, far: 200, position: [0, 0.3, 7] }}
      dpr={dpr}
      gl={{ antialias, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(low)}
        onIncline={() => setDpr(high)}
      />
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
