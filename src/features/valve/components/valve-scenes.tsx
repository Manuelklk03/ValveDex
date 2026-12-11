"use client";

import { useFrame } from "@react-three/fiber";
import { Billboard, useGLTF } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Mini, type Model } from "./valve-sagas-action";
import { csScenes } from "./valve-scene-cs";
import { csgScenes } from "./valve-scene-csg";
import { cs2Scenes } from "./valve-scene-cs2";
import { csgoScenes } from "./valve-scene-csgo";
import { l4dScenes } from "./valve-scene-l4d";
import { hlScenes } from "./valve-scene-hl";
import { hl2Scenes } from "./valve-scene-hl2";
import { epScenes } from "./valve-scene-ep";
import { portalScenes } from "./valve-scene-portal";
import { tf2Scenes } from "./valve-scene-tf2";
import { tfcScenes } from "./valve-scene-tfc";

// Motor de escenas guionizadas de la mesa-mapa. Una escena es un reparto de modelos 3D y, para cada uno, una función pura que
// dice dónde está y qué hace en el segundo `u` de la escena (correr, apuntar, caer muerto…). El motor coloca cada modelo,
// dispara balas hacia donde apunta quien tiene `aim`, y cuando termina una escena se pasa a la siguiente

export type Pose = {
  x: number;
  z: number;
  // Hacia dónde mira (0 = +z)
  yaw: number;
  y?: number;
  // Inclinación hacia delante (carrera) y vuelco lateral
  pitch?: number;
  roll?: number;
  // 0 de pie, 1 tumbado
  fall?: number;
  scale?: number;
  // Si apunta a algo, dispara hacia allí
  aim?: [number, number] | null;
  // Clip horneado en el modelo (correr, caer…) y por dónde va: en un bucle son vueltas completas; en uno de una sola vez,
  // de 0 a 1 (se queda en el último fotograma)
  clip?: string;
  phase?: number;
  // Al cambiar de clip (correr a caer) se funde con el anterior en vez de saltar de pose
  blend?: { clip: string; phase: number; weight: number };
  // Esconde el arma de la mano (la C4 una vez plantada)
  hideHeld?: boolean;
};
export type Actor = {
  model: Model;
  fn: (u: number) => Pose;
  // Ojo propio sobre el modelo (el de Wheatley es un sprite del juego, no viene en el .mdl): centro (y, z) en el marco del
  // actor, radio y adónde mira la pupila en cada instante (-1 a 1 en cada eje, relativo al cuerpo)
  eye?: {
    y: number;
    z: number;
    r: number;
    look: (u: number) => [number, number];
  };
  fire?: {
    every: number;
    color: string;
    speed: number;
    height: number;
    // Color distinto según el instante (portal naranja y portal azul) y tamaño del proyectil
    colorAt?: (u: number) => string;
    size?: number;
  };
};
export type Scene = {
  name: string;
  duration: number;
  // Mapa del escenario sobre el que ocurre
  stage: number;
  // Juego de la escena: si la zona tiene un mapa de ese juego, la escena ocurre sobre él en vez de usar `stage`
  game?: string;
  actors: Actor[];
  // Rótulo sobre el centro del nivel (CT WINS…) entre dos instantes de la escena
  banner?: { text: string; color: string; from: number; to: number };
  // Explosión en un punto del nivel (la C4): bola de fuego que se abre y se apaga
  blast?: { at: [number, number]; time: number };
  // Portales de Portal: discos verticales que se abren y se cierran entre dos instantes
  // Globos de diálogo sobre un punto: aparecen entre dos instantes con tres puntos que se encienden por turnos
  bubbles?: { at: [number, number, number]; from: number; to: number }[];
  portals?: {
    at: [number, number];
    // Hacia dónde mira el disco (0 = +z)
    yaw: number;
    color: string;
    from: number;
    to: number;
  }[];
};

export const SCENES: Record<string, Scene[]> = {
  "left-4-dead": l4dScenes,
  "counter-strike": [...csScenes, ...csgScenes, ...csgoScenes, ...cs2Scenes],
  "half-life": [...hlScenes, ...hl2Scenes, ...epScenes],
  portal: portalScenes,
  "team-fortress": [...tfcScenes, ...tf2Scenes],
};

const BULLETS = 20;
const FLASHES = 28;

type Clip = {
  start: number;
  count: number;
  loop: boolean;
  seconds: number;
  // Matriz del arma en cada fotograma (16 números, columnas)
  attach?: number[][];
};
type Rig = {
  meshes: THREE.Mesh[];
  clips: Record<string, Clip>;
  held: THREE.Object3D | null;
};

// Busca en un actor sus mallas animables y la tabla de clips que dejó el conversor en el nodo
function findRig(group: THREE.Group): Rig | null {
  const meshes: THREE.Mesh[] = [];
  let clips: Record<string, Clip> | null = null;
  let held: THREE.Object3D | null = null;
  group.traverse((object) => {
    if (object.name === "__held") held = object;
    if (object instanceof THREE.Mesh && object.morphTargetInfluences)
      meshes.push(object);
    const found = object.userData?.clips as Record<string, Clip> | undefined;
    if (found) clips = found;
  });
  return meshes.length > 0 && clips ? { meshes, clips, held } : null;
}

// Pesos de un clip en un instante: mezcla los dos fotogramas vecinos
function addClip(
  rig: Rig,
  name: string | undefined,
  phase: number,
  weight: number,
) {
  const clip = rig.clips[name ?? Object.keys(rig.clips)[0]];
  if (!clip || weight <= 0) return null;
  const pos = clip.loop
    ? (((phase % 1) + 1) % 1) * clip.count
    : Math.min(1, Math.max(0, phase)) * (clip.count - 1);
  const a = Math.floor(pos) % clip.count;
  const b = clip.loop ? (a + 1) % clip.count : Math.min(a + 1, clip.count - 1);
  const f = pos - Math.floor(pos);
  for (const mesh of rig.meshes) {
    const w = mesh.morphTargetInfluences!;
    w[clip.start + a] += (1 - f) * weight;
    w[clip.start + b] += f * weight;
  }
  return { clip, a, b, f };
}

// Coloca el actor en un instante de un clip (y, si se está fundiendo desde otro, en una mezcla de los dos)
function playClip(
  rig: Rig,
  name: string | undefined,
  phase: number,
  blend?: Pose["blend"],
  hideHeld?: boolean,
) {
  for (const mesh of rig.meshes) mesh.morphTargetInfluences!.fill(0);
  const mixed = blend ? Math.min(1, Math.max(0, blend.weight)) : 0;
  if (blend && mixed > 0) addClip(rig, blend.clip, blend.phase, mixed);
  const main = addClip(rig, name, phase, 1 - mixed);
  // El arma sigue a la mano: se mezclan las matrices de los dos fotogramas
  const from = main?.clip.attach?.[main.a];
  const to = main?.clip.attach?.[main.b];
  if (rig.held && main && from && to) {
    const e = rig.held.matrix.elements;
    for (let k = 0; k < 16; k++) e[k] = from[k] + (to[k] - from[k]) * main.f;
    rig.held.visible = !hideHeld;
    rig.held.matrixWorldNeedsUpdate = true;
  }
}

// Rótulo grande con el color del bando que gana
function makeBanner(text: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  if (g) {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "900 150px Archivo, system-ui, sans-serif";
    g.lineWidth = 16;
    g.strokeStyle = "rgba(0,0,0,0.85)";
    g.strokeText(text, 512, 134);
    g.shadowColor = color;
    g.shadowBlur = 36;
    g.fillStyle = color;
    g.fillText(text, 512, 134);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Portal al estilo del juego: óvalo alto con borde brillante, resplandor exterior e interior oscuro teñido del color
function makePortalTexture(color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 460;
  const g = canvas.getContext("2d");
  if (g) {
    const rx = 84;
    const ry = 176;
    g.translate(128, 230);
    // Resplandor
    g.shadowColor = color;
    g.shadowBlur = 46;
    g.strokeStyle = color;
    g.lineWidth = 16;
    g.beginPath();
    g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();
    g.shadowBlur = 0;
    // Interior: el color se oscurece hacia el centro y deja ver un velo
    g.save();
    g.scale(rx, ry);
    const fill = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    fill.addColorStop(0, "rgba(10,12,20,0.88)");
    fill.addColorStop(0.7, "rgba(10,12,20,0.7)");
    fill.addColorStop(1, color);
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
    // Borde interior claro
    g.strokeStyle = "rgba(255,255,255,0.75)";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, rx - 7, ry - 7, 0, 0, Math.PI * 2);
    g.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function resetSim(sim: {
  next: number[];
  cycle: number[];
  kick: number[];
  b: { t0: number }[];
}) {
  sim.next.length = 0;
  sim.cycle.length = 0;
  sim.kick.length = 0;
  for (const b of sim.b) b.t0 = -1;
}

// Se monta cuando los modelos de la escena ya cargaron: va dentro del mismo Suspense que ellos
function Loaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(() => onLoaded(), [onLoaded]);
  return null;
}

export function SceneAction({
  scenes,
  index,
  next,
  reduced,
  onReady,
}: {
  scenes: Scene[];
  index: number;
  // Escena que viene después: se precargan sus modelos
  next: number;
  reduced: boolean;
  // Avisa de que los modelos de esta escena ya están cargados (su reloj empieza entonces)
  onReady?: (index: number) => void;
}) {
  const scene = scenes[index % scenes.length];
  const refs = useRef<(THREE.Group | null)[]>([]);
  // Mallas con objetivos de morfado de cada actor y sus clips (se leen una vez cargado el modelo)
  const rigs = useRef<(Rig | null)[]>([]);
  const bannerMat = useRef<THREE.MeshBasicMaterial>(null);
  const blastMesh = useRef<THREE.Mesh>(null);
  const blastRing = useRef<THREE.Mesh>(null);
  const portalMeshes = useRef<(THREE.Group | null)[]>([]);
  const eyes = useRef<{ iris: THREE.Mesh | null; pupil: THREE.Mesh | null }[]>(
    [],
  );
  const bubbleGroups = useRef<(THREE.Group | null)[]>([]);
  const bubbleDots = useRef<(THREE.Mesh | null)[][]>([]);
  const bannerTexture = useMemo(
    () =>
      scene.banner ? makeBanner(scene.banner.text, scene.banner.color) : null,
    [scene.banner],
  );
  useEffect(() => () => bannerTexture?.dispose(), [bannerTexture]);
  const portalTextures = useMemo(
    () => scene.portals?.map((portal) => makePortalTexture(portal.color)) ?? [],
    [scene.portals],
  );
  useEffect(
    () => () => portalTextures.forEach((texture) => texture.dispose()),
    [portalTextures],
  );
  const bullets = useRef<(THREE.Mesh | null)[]>([]);
  const flashes = useRef<(THREE.Mesh | null)[]>([]);
  const sim = useMemo(
    () => ({
      next: [] as number[],
      cycle: [] as number[],
      kick: [] as number[],
      b: Array.from({ length: BULLETS }, () => ({
        t0: -1,
        dur: 1,
        color: "#fff",
        size: 1,
        from: new THREE.Vector3(),
        to: new THREE.Vector3(),
      })),
      f: Array.from({ length: FLASHES }, () => ({
        t0: -9,
        size: 0.1,
        color: "#fff",
        pos: new THREE.Vector3(),
      })),
    }),
    [],
  );

  const clock = useRef({ scene: -1, t0: 0, flash: 0 });
  // Escena cuyos modelos están ya montados
  const loaded = useRef(-1);
  const markLoaded = useCallback(() => {
    loaded.current = index;
    onReady?.(index);
  }, [index, onReady]);

  // El siguiente reparto se carga con antelación para que el cambio de escena no deje un hueco sin personajes
  useEffect(() => {
    const upcoming = scenes[next % scenes.length];
    for (const a of upcoming.actors) {
      useGLTF.preload(a.model.url);
      if (a.model.weapon) useGLTF.preload(a.model.weapon);
    }
  }, [scenes, next]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (clock.current.scene !== index) {
      clock.current.scene = index;
      clock.current.t0 = -1;
      resetSim(sim);
      rigs.current.length = 0;
    }
    // La escena empieza a contar cuando sus modelos están cargados, no cuando se pide
    if (loaded.current !== index) return;
    if (clock.current.t0 < 0) clock.current.t0 = t;
    // Con movimiento reducido la escena se queda congelada en un instante vistoso
    const u = reduced ? 4 : t - clock.current.t0;
    const flash = (pos: THREE.Vector3, size: number, color: string) => {
      const slot = sim.f[clock.current.flash % FLASHES];
      clock.current.flash += 1;
      slot.t0 = t;
      slot.size = size;
      slot.color = color;
      slot.pos.copy(pos);
    };

    scene.actors.forEach((a, i) => {
      const g = refs.current[i];
      if (!g) return;
      const p = a.fn(u);
      const k = Math.exp(-(t - (sim.kick[i] ?? -9)) * 11) * 0.03;
      g.position.set(
        p.x - Math.sin(p.yaw) * k,
        p.y ?? 0,
        p.z - Math.cos(p.yaw) * k,
      );
      g.rotation.set(
        (p.pitch ?? 0) + (p.fall ?? 0) * (Math.PI / 2),
        p.yaw,
        p.roll ?? 0,
      );
      const s = p.scale ?? 1;
      g.scale.setScalar(Math.max(s, 0.0001));
      // El arma carga después del personaje: se sigue buscando hasta tenerla
      if (!rigs.current[i] || (a.model.weapon && !rigs.current[i]?.held)) {
        rigs.current[i] = findRig(g);
      }
      const rig = rigs.current[i];
      if (rig) playClip(rig, p.clip, p.phase ?? 0, p.blend, p.hideHeld);
      g.visible = s > 0.02;
      const eye = eyes.current[i];
      if (a.eye && eye?.iris && eye.pupil) {
        const [lx, ly] = a.eye.look(u);
        // Un NaN en x deja el ojo apagado (dormido)
        if (eye.iris.parent) eye.iris.parent.visible = !Number.isNaN(lx);
        eye.iris.position.set(lx * a.eye.r * 0.3, ly * a.eye.r * 0.3, 0.002);
        eye.pupil.position.set(lx * a.eye.r * 0.45, ly * a.eye.r * 0.45, 0.004);
      }

      // Al dejar de disparar se reinicia el ciclo: la siguiente ráfaga vuelve a empezar en 0 y también debe soltar su tiro
      if (p.clip !== "shoot") sim.cycle[i] = -1;
      if (reduced || !a.fire || !p.aim || !g.visible) return;
      if (p.clip === "shoot" && p.phase !== undefined) {
        // El tiro sale justo cuando empieza un ciclo de la animación de disparar (su fotograma de más retroceso)
        const cycle = Math.floor(p.phase);
        if (sim.cycle[i] === cycle) return;
        sim.cycle[i] = cycle;
      } else {
        if (sim.next[i] === undefined) sim.next[i] = t + (i % 5) * 0.07;
        if (t < sim.next[i]) return;
        sim.next[i] = t + a.fire.every * (0.75 + Math.random() * 0.5);
      }
      const slot = sim.b.find((b) => b.t0 < 0);
      if (!slot) return;
      slot.from.set(
        p.x + Math.sin(p.yaw) * 0.14,
        a.fire.height,
        p.z + Math.cos(p.yaw) * 0.14,
      );
      slot.to.set(p.aim[0], a.fire.height * 0.8, p.aim[1]);
      slot.dur = Math.max(0.06, slot.from.distanceTo(slot.to) / a.fire.speed);
      slot.color = a.fire.colorAt ? a.fire.colorAt(u) : a.fire.color;
      slot.size = a.fire.size ?? 1;
      slot.t0 = t;
      sim.kick[i] = t;
      flash(slot.from, 0.025, a.fire.color);
    });

    sim.b.forEach((b, k) => {
      const m = bullets.current[k];
      if (!m) return;
      if (b.t0 < 0) {
        m.visible = false;
        return;
      }
      const p = (t - b.t0) / b.dur;
      if (p >= 1) {
        b.t0 = -1;
        m.visible = false;
        flash(b.to, 0.04, b.color);
        return;
      }
      m.visible = true;
      m.position.lerpVectors(b.from, b.to, p);
      m.scale.setScalar(b.size);
      (m.material as THREE.MeshBasicMaterial).color.set(b.color);
    });

    sim.f.forEach((fl, k) => {
      const m = flashes.current[k];
      if (!m) return;
      const p = (t - fl.t0) / 0.18;
      if (p < 0 || p >= 1) {
        m.visible = false;
        return;
      }
      m.visible = true;
      m.position.copy(fl.pos);
      m.scale.setScalar(fl.size * (0.6 + p * 1.4));
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = 1 - p;
      mat.color.set(fl.color);
    });

    // Rótulo de victoria
    if (bannerMat.current && scene.banner) {
      const { from, to } = scene.banner;
      bannerMat.current.opacity =
        Math.min(1, Math.max(0, (u - from) / 0.5)) *
        (1 - Math.min(1, Math.max(0, (u - (to - 0.8)) / 0.8)));
    }
    // Globos de diálogo: crecen al empezar a hablar y los tres puntos se encienden por turnos
    scene.bubbles?.forEach((bubble, k) => {
      const g = bubbleGroups.current[k];
      if (!g) return;
      const grow = Math.min(1, Math.max(0, (u - bubble.from) / 0.25));
      const shrink = Math.min(1, Math.max(0, (bubble.to - u) / 0.25));
      const sc = Math.min(grow, shrink);
      g.visible = sc > 0.01;
      g.scale.setScalar(Math.max(sc, 0.001));
      bubbleDots.current[k]?.forEach((d, i) => {
        if (!d) return;
        const on = 0.35 + 0.65 * Math.max(0, Math.sin(u * 7 - i * 1.1));
        (d.material as THREE.MeshBasicMaterial).opacity = on;
      });
    });
    // Portales: se abren con un rebote y se cierran al final
    scene.portals?.forEach((portal, k) => {
      const g = portalMeshes.current[k];
      if (!g) return;
      const open = Math.min(1, Math.max(0, (u - portal.from) / 0.4));
      const close = 1 - Math.min(1, Math.max(0, (u - (portal.to - 0.4)) / 0.4));
      const k2 = open * close;
      g.visible = k2 > 0.01;
      g.scale.set(k2 * (1 + Math.sin(t * 6 + k) * 0.03), k2, 1);
    });
    // Explosión
    if (blastMesh.current && blastRing.current && scene.blast) {
      const t = u - scene.blast.time;
      const on = t >= 0 && t < 1.6;
      blastMesh.current.visible = on;
      blastRing.current.visible = on;
      if (on) {
        const k = 1 - Math.pow(1 - Math.min(1, t / 0.9), 3);
        blastMesh.current.scale.setScalar(0.1 + k * 0.7);
        (blastMesh.current.material as THREE.MeshBasicMaterial).opacity =
          0.9 * (1 - Math.min(1, t / 1.6));
        blastRing.current.scale.setScalar(0.15 + k * 1.3);
        (blastRing.current.material as THREE.MeshBasicMaterial).opacity =
          0.8 * (1 - Math.min(1, t / 1.2));
      }
    }
  });

  return (
    <group>
      <Suspense fallback={null}>
        <group key={index}>
          {scene.actors.map((a, i) => (
            <group
              key={i}
              ref={(g) => {
                refs.current[i] = g;
                if (g) g.rotation.order = "YXZ";
              }}
            >
              <Mini model={a.model} />
              {a.eye && (
                <group position={[0, a.eye.y, a.eye.z]}>
                  <mesh raycast={() => null}>
                    <circleGeometry args={[a.eye.r, 32]} />
                    <meshBasicMaterial color="#f4f8ff" toneMapped={false} />
                  </mesh>
                  <mesh
                    raycast={() => null}
                    ref={(m) => {
                      (eyes.current[i] ??= { iris: null, pupil: null }).iris =
                        m;
                    }}
                  >
                    <circleGeometry args={[a.eye.r * 0.62, 32]} />
                    <meshBasicMaterial color="#4fc3ff" toneMapped={false} />
                  </mesh>
                  <mesh
                    raycast={() => null}
                    ref={(m) => {
                      (eyes.current[i] ??= { iris: null, pupil: null }).pupil =
                        m;
                    }}
                  >
                    <circleGeometry args={[a.eye.r * 0.3, 24]} />
                    <meshBasicMaterial color="#04101c" toneMapped={false} />
                  </mesh>
                </group>
              )}
            </group>
          ))}
          <Loaded onLoaded={markLoaded} />
        </group>
      </Suspense>
      {scene.banner && bannerTexture && (
        <Billboard position={[0, 1.05, 0]}>
          <mesh raycast={() => null} renderOrder={20}>
            <planeGeometry args={[1.7, 0.43]} />
            <meshBasicMaterial
              ref={bannerMat}
              map={bannerTexture}
              transparent
              opacity={0}
              depthTest={false}
              toneMapped={false}
            />
          </mesh>
        </Billboard>
      )}
      {scene.bubbles?.map((bubble, k) => (
        <Billboard key={`bb${k}`} position={bubble.at}>
          <group
            ref={(g) => {
              bubbleGroups.current[k] = g;
            }}
            visible={false}
          >
            <mesh raycast={() => null} renderOrder={21}>
              <planeGeometry args={[0.46, 0.26]} />
              <meshBasicMaterial
                color="#f4f7ff"
                transparent
                opacity={0.95}
                depthTest={false}
                toneMapped={false}
              />
            </mesh>
            <mesh
              raycast={() => null}
              renderOrder={21}
              position={[-0.08, -0.16, 0]}
              rotation={[0, 0, Math.PI / 4]}
            >
              <planeGeometry args={[0.07, 0.07]} />
              <meshBasicMaterial
                color="#f4f7ff"
                transparent
                opacity={0.95}
                depthTest={false}
                toneMapped={false}
              />
            </mesh>
            {[-0.11, 0, 0.11].map((x, i) => (
              <mesh
                key={i}
                raycast={() => null}
                renderOrder={22}
                position={[x, 0, 0.001]}
                ref={(m) => {
                  (bubbleDots.current[k] ??= [])[i] = m;
                }}
              >
                <circleGeometry args={[0.032, 14]} />
                <meshBasicMaterial
                  color="#1d2330"
                  transparent
                  depthTest={false}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </Billboard>
      ))}
      {scene.portals?.map((portal, k) => (
        <group
          key={`p${k}`}
          ref={(g) => {
            portalMeshes.current[k] = g;
          }}
          position={[portal.at[0], 0.42, portal.at[1]]}
          rotation={[0, portal.yaw, 0]}
          visible={false}
        >
          <mesh raycast={() => null}>
            <planeGeometry args={[0.46, 0.82]} />
            <meshBasicMaterial
              map={portalTextures[k]}
              transparent
              depthWrite={false}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      {scene.blast && (
        <group position={[scene.blast.at[0], 0.12, scene.blast.at[1]]}>
          <mesh ref={blastMesh} visible={false} raycast={() => null}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshBasicMaterial
              color="#ffb04a"
              transparent
              opacity={0.9}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh
            ref={blastRing}
            visible={false}
            rotation={[-Math.PI / 2, 0, 0]}
            raycast={() => null}
          >
            <ringGeometry args={[0.85, 1, 40]} />
            <meshBasicMaterial
              color="#fff0c0"
              transparent
              opacity={0.8}
              depthWrite={false}
              toneMapped={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
      {Array.from({ length: BULLETS }, (_, k) => (
        <mesh
          key={`b${k}`}
          ref={(m) => {
            bullets.current[k] = m;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.012, 6, 5]} />
          <meshBasicMaterial color="#ffe9a0" toneMapped={false} />
        </mesh>
      ))}
      {Array.from({ length: FLASHES }, (_, k) => (
        <mesh
          key={`f${k}`}
          ref={(m) => {
            flashes.current[k] = m;
          }}
          visible={false}
        >
          <sphereGeometry args={[1, 8, 6]} />
          <meshBasicMaterial
            color="#ffe9a0"
            transparent
            opacity={1}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
