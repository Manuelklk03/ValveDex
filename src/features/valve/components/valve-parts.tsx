"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Número pseudoaleatorio estable entre 0 y 1 (sin Math.random: la zona industrial es la misma en cada carga)
export function hash(n: number) {
  const x = Math.sin(n * 91.7) * 43758.5453;
  return x - Math.floor(x);
}

type Vec3 = [number, number, number];

export type Vent = {
  // Punto de salida y dirección hacia la que sale el vapor
  p: Vec3;
  d: Vec3;
  // Bocanadas, tamaño y velocidad (una rotura suelta más, más grande y más deprisa que una brida)
  count?: number;
  size?: number;
  speed?: number;
  // Chorro a presión: sale en línea recta, rápido y abriéndose en cono, en vez de subir como una nube
  jet?: boolean;
};

// Nube de vapor: una mancha con volumen (varias manchas suaves superpuestas) que se desvanece en los bordes
function makeCloudTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    for (let i = 0; i < 34; i += 1) {
      const x = size / 2 + (hash(i + 3) - 0.5) * 130;
      const y = size / 2 + (hash(i + 40) - 0.5) * 130;
      const r = (i < 12 ? 34 : 14) + hash(i + 80) * (i < 12 ? 48 : 26);
      const gradient = g.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, "rgba(255,255,255,0.4)");
      gradient.addColorStop(0.6, "rgba(255,255,255,0.14)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gradient;
      g.fillRect(0, 0, size, size);
    }
    // Borde deshilachado: se borran manchas pequeñas alrededor para que no sea una bola redonda
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 16; i += 1) {
      const a = hash(i + 200) * Math.PI * 2;
      const d = size * (0.2 + hash(i + 300) * 0.16);
      const x = size / 2 + Math.cos(a) * d;
      const y = size / 2 + Math.sin(a) * d;
      const r = 26 + hash(i + 400) * 30;
      const bite = g.createRadialGradient(x, y, 0, x, y, r);
      bite.addColorStop(0, "rgba(0,0,0,0.5)");
      bite.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = bite;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Borde suave: la nube no puede terminar en un corte recto
    g.globalCompositeOperation = "destination-in";
    const edge = g.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.18,
      size / 2,
      size / 2,
      size / 2,
    );
    edge.addColorStop(0, "rgba(255,255,255,1)");
    edge.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = edge;
    g.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Cada bocanada es un cuadrado que mira a la cámara: posición, [tamaño, opacidad, giro] por instancia. Todas juntas son
// un solo dibujo (antes cada una era un sprite con su propio material)
const STEAM_VERTEX = /* glsl */ `
  attribute vec3 iPos;
  attribute vec3 iData;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    vUv = uv;
    vOpacity = iData.y;
    float c = cos(iData.z);
    float s = sin(iData.z);
    vec2 p = position.xy * iData.x;
    p = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
    vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
    mv.xy += p;
    gl_Position = projectionMatrix * mv;
  }
`;
const STEAM_FRAGMENT = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 color;
  varying vec2 vUv;
  varying float vOpacity;
  void main() {
    float a = texture2D(map, vUv).a * vOpacity;
    gl_FragColor = vec4(color, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Vapor: bocanadas que salen de cada punto, se ensanchan girando y se disipan. Las bridas lo sueltan en nubes que suben;
// las roturas, en chorros a presión que se abren en cono
export function Steam({ vents, reduced }: { vents: Vent[]; reduced: boolean }) {
  const cloud = useMemo(() => makeCloudTexture(), []);
  const puffs = useMemo(
    () =>
      vents.flatMap((vent, vi) => {
        const count = vent.count ?? 4;
        return Array.from({ length: count }, (_, k) => ({
          vent,
          phase: k / count,
          seed: vi * 13 + k,
        }));
      }),
    [vents],
  );
  const geometry = useMemo(() => {
    const quad = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = quad.index;
    geo.setAttribute("position", quad.getAttribute("position"));
    geo.setAttribute("uv", quad.getAttribute("uv"));
    geo.setAttribute(
      "iPos",
      new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * 3), 3),
    );
    geo.setAttribute(
      "iData",
      new THREE.InstancedBufferAttribute(new Float32Array(puffs.length * 3), 3),
    );
    geo.instanceCount = puffs.length;
    return geo;
  }, [puffs]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          map: { value: cloud },
          color: { value: new THREE.Color("#f1f5f9") },
        },
        vertexShader: STEAM_VERTEX,
        fragmentShader: STEAM_FRAGMENT,
        transparent: true,
        depthWrite: false,
      }),
    [cloud],
  );

  useEffect(
    () => () => {
      cloud.dispose();
      geometry.dispose();
      material.dispose();
    },
    [cloud, geometry, material],
  );

  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const pos = geometry.getAttribute("iPos") as THREE.InstancedBufferAttribute;
    const data = geometry.getAttribute(
      "iData",
    ) as THREE.InstancedBufferAttribute;
    puffs.forEach(({ vent, phase, seed }, i) => {
      const speed = vent.speed ?? 1;
      const size = vent.size ?? 1;
      const jet = vent.jet === true;
      const life = reduced
        ? 0.3 + phase * 0.4
        : (t * 0.34 * speed + phase + hash(seed) * 0.3) % 1;
      const fade =
        Math.min(life / (jet ? 0.04 : 0.1), 1) * (1 - life) ** (jet ? 1.4 : 1);
      const reach = (jet ? 6 : 2.6) * speed * life;
      // El chorro se abre en cono; la nube se ladea con el aire
      const spread = (jet ? 0.55 : 0.35) * life;
      pos.setXYZ(
        i,
        vent.p[0] +
          vent.d[0] * reach +
          (hash(seed + 1) - 0.5) * spread * 2 +
          Math.sin(life * (jet ? 9 : 5) + seed) * (jet ? 0.14 : 0.3) * life,
        vent.p[1] + vent.d[1] * reach + (hash(seed + 2) - 0.5) * spread * 2,
        vent.p[2] +
          vent.d[2] * reach +
          (hash(seed + 3) - 0.5) * spread * 2 +
          (jet ? 0 : Math.cos(life * 4 + seed) * 0.3 * life),
      );
      data.setXYZ(
        i,
        ((jet ? 0.3 : 1) + life * (jet ? 2.5 : 3.2)) * size,
        fade * (jet ? 0.95 : 0.7),
        seed + life * (hash(seed + 4) - 0.5) * 2.4,
      );
    });
    pos.needsUpdate = true;
    data.needsUpdate = true;
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      frustumCulled={false}
      raycast={() => null}
    />
  );
}

// ── Texturas de metal ───────────────────────────────────────────────────────────────────────────────────────────────

// Grano fino determinista: rompe los degradados lisos del canvas y da aspecto de chapa real
function addGrain(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number,
) {
  const image = g.getImageData(0, 0, w, h);
  const d = image.data;
  let s = 12345;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = (s / 4294967296 - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  g.putImageData(image, 0, 0);
}

// Pinta la pared dos veces con la misma composición: una de color y otra de relieve (gris: claro sobresale, oscuro se hunde)
function paintWall(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  bump: boolean,
) {
  const P = 512;
  g.fillStyle = bump ? "#6c6c6c" : "#232426";
  g.fillRect(0, 0, W, H);
  for (let x = 0; x < W / P; x += 1) {
    for (let y = 0; y < H / P; y += 1) {
      const px = x * P;
      const py = y * P;
      const tone = hash(x * 7 + y * 13);
      // Chapa, algo distinta de sus vecinas
      g.fillStyle = bump
        ? "#8e8e8e"
        : `rgb(${40 + tone * 14},${41 + tone * 14},${44 + tone * 14})`;
      g.fillRect(px + 8, py + 8, P - 16, P - 16);
      // Suciedad acumulada en la parte baja de la chapa
      const grime = g.createLinearGradient(0, py, 0, py + P);
      grime.addColorStop(0.5, "rgba(0,0,0,0)");
      grime.addColorStop(1, bump ? "rgba(0,0,0,0.1)" : "rgba(0,0,0,0.36)");
      g.fillStyle = grime;
      g.fillRect(px + 8, py + 8, P - 16, P - 16);
      // Junta hundida y filo de luz en el borde de la chapa
      g.strokeStyle = bump ? "#262626" : "#0e0f10";
      g.lineWidth = 15;
      g.strokeRect(px + 7, py + 7, P - 14, P - 14);
      g.strokeStyle = bump ? "#c8c8c8" : "rgba(135,138,146,0.32)";
      g.lineWidth = 3;
      g.strokeRect(px + 19, py + 19, P - 38, P - 38);
      // Cordón de soldadura a lo largo de la junta superior
      for (let i = 0; i < 90; i += 1) {
        const wx = px + 34 + i * ((P - 68) / 89);
        const wy = py + 30 + (hash(i + x * 31 + y) - 0.5) * 3;
        const light = hash(i * 3 + x + y * 5) > 0.5;
        g.fillStyle = bump
          ? "#c4c4c4"
          : light
            ? "rgba(112,114,120,0.34)"
            : "rgba(8,8,9,0.4)";
        g.beginPath();
        g.ellipse(wx, wy, 4, 2 + hash(i + 17) * 2, 0.5, 0, Math.PI * 2);
        g.fill();
      }
      // Remaches con luz, sombra y chorreón de óxido debajo
      const points = [
        [38, 52],
        [P - 38, 52],
        [38, P - 38],
        [P - 38, P - 38],
        [P / 2, P - 38],
        [38, P / 2],
        [P - 38, P / 2],
      ];
      points.forEach(([dx, dy], k) => {
        const cx = px + dx;
        const cy = py + dy;
        if (bump) {
          const gr = g.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 13);
          gr.addColorStop(0, "#ffffff");
          gr.addColorStop(1, "#8a8a8a");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(cx, cy, 13, 0, Math.PI * 2);
          g.fill();
        } else {
          g.fillStyle = "rgba(0,0,0,0.5)";
          g.beginPath();
          g.arc(cx + 2, cy + 3, 9, 0, Math.PI * 2);
          g.fill();
          const head = g.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, 9);
          head.addColorStop(0, "#66686d");
          head.addColorStop(0.65, "#3d3e42");
          head.addColorStop(1, "#222326");
          g.fillStyle = head;
          g.beginPath();
          g.arc(cx, cy, 8, 0, Math.PI * 2);
          g.fill();
          const len = 60 + hash(x * 50 + y * 9 + k * 3) * 170;
          const streak = g.createLinearGradient(0, cy, 0, cy + len);
          streak.addColorStop(0, "rgba(128,58,24,0.45)");
          streak.addColorStop(1, "rgba(128,58,24,0)");
          g.fillStyle = streak;
          g.fillRect(cx - 3, cy + 6, 5 + hash(k + x) * 5, len);
        }
      });
    }
  }
  // Rayones y golpes
  for (let i = 0; i < 170; i += 1) {
    const sx = hash(i) * W;
    const sy = hash(i + 300) * H;
    const length = 20 + hash(i + 600) * 110;
    const angle = (hash(i + 900) - 0.5) * 1.1 + (i % 3 === 0 ? Math.PI / 2 : 0);
    g.strokeStyle = bump ? "rgba(0,0,0,0.5)" : "rgba(215,218,224,0.11)";
    g.lineWidth = 1 + hash(i + 1200) * 1.6;
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + Math.cos(angle) * length, sy + Math.sin(angle) * length);
    g.stroke();
  }
  // Manchas de óxido y humedad
  for (let i = 0; i < 130; i += 1) {
    const mx = hash(i + 40) * W;
    const my = hash(i + 140) * H;
    const r = 26 + hash(i + 240) * 90;
    const rust = i % 3 === 0;
    if (bump) {
      // El óxido pica la chapa: puntos hundidos
      for (let k = 0; k < (rust ? 9 : 2); k += 1) {
        g.fillStyle = "rgba(0,0,0,0.5)";
        g.beginPath();
        g.arc(
          mx + (hash(i * 9 + k) - 0.5) * r,
          my + (hash(i * 9 + k + 50) - 0.5) * r,
          1.5 + hash(i + k) * 3.5,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    } else {
      const gradient = g.createRadialGradient(mx, my, 0, mx, my, r);
      gradient.addColorStop(
        0,
        rust ? "rgba(118,54,22,0.3)" : "rgba(0,0,0,0.22)",
      );
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gradient;
      g.fillRect(mx - r, my - r, r * 2, r * 2);
    }
  }
  // Moteado de chapa envejecida: manchas pequeñas, claras y oscuras
  if (!bump) {
    for (let i = 0; i < 2600; i += 1) {
      const shade = hash(i + 7000) > 0.55 ? "190,186,178" : "0,0,0";
      g.fillStyle = `rgba(${shade},${0.03 + hash(i + 8000) * 0.09})`;
      g.beginPath();
      g.ellipse(
        hash(i + 5000) * W,
        hash(i + 6000) * H,
        1 + hash(i + 9000) * 7,
        1 + hash(i + 9500) * 4,
        hash(i) * 3,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  }
  addGrain(g, g.canvas.width, g.canvas.height, bump ? 26 : 18);
}

// El relieve (bump) cuesta mucho en relleno de píxeles sobre superficies tan grandes: las texturas llevan el sombreado
// de juntas, remaches y soldaduras ya pintado en el color, y solo se genera el mapa de color
type MetalMaps = {
  map: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
};

let wallBase: MetalMaps | null = null;
// Las texturas de pared se pintan una vez y se comparten (la pared frontal y el pasillo usan la misma, con otra repetición)
function wallMapsBase(): MetalMaps {
  if (wallBase) return wallBase;
  const W = 2048;
  const H = 1024;
  const make = (bump: boolean) => {
    const canvas = document.createElement("canvas");
    // Se compone a 2048 × 1024 y se pinta a la mitad: misma nitidez que la textura anterior con cuatro veces menos píxeles
    canvas.width = W / 2;
    canvas.height = H / 2;
    const g = canvas.getContext("2d");
    if (g) {
      g.scale(0.5, 0.5);
      paintWall(g, W, H, bump);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 2;
    texture.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    return texture;
  };
  wallBase = { map: make(false) };
  return wallBase;
}

// Copia con otra repetición que comparte la imagen (una sola subida a la GPU)
function repeated(texture: THREE.CanvasTexture, x: number, y: number) {
  const copy = texture.clone();
  copy.repeat.set(x, y);
  copy.wrapS = copy.wrapT = THREE.RepeatWrapping;
  copy.needsUpdate = true;
  return copy;
}

// Chapa de pared: paneles con juntas hundidas, soldaduras, remaches con chorreones de óxido, rayones y manchas. Devuelve
// el color y el mapa de relieve con la repetición pedida
export function makeWallMaps(repeatX: number, repeatY: number) {
  const base = wallMapsBase();
  return {
    map: repeated(base.map, repeatX, repeatY),
  };
}

function paintPipe(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  bump: boolean,
) {
  g.fillStyle = bump ? "#808080" : "#dcd5cd";
  g.fillRect(0, 0, W, H);
  // Fibra del metal a lo largo del tubo
  for (let i = 0; i < 700; i += 1) {
    const x = hash(i) * W;
    const light = hash(i + 700) > 0.5;
    g.strokeStyle = bump
      ? `rgba(${light ? 255 : 0},${light ? 255 : 0},${light ? 255 : 0},${0.04 + hash(i + 1400) * 0.08})`
      : `rgba(${light ? 255 : 40},${light ? 250 : 30},${light ? 240 : 25},${0.04 + hash(i + 1400) * 0.09})`;
    g.lineWidth = 0.8 + hash(i + 2100) * 2.2;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  // Uniones soldadas cada media vuelta del dibujo: banda oscura con cordón de luz
  for (const y of [0, H / 2]) {
    g.fillStyle = bump ? "#4a4a4a" : "rgba(34,26,20,0.55)";
    g.fillRect(0, y - 14, W, 28);
    g.fillStyle = bump ? "#dcdcdc" : "rgba(235,225,210,0.35)";
    g.fillRect(0, y - 4, W, 8);
    for (let i = 0; i < 40; i += 1) {
      g.fillStyle = bump ? "#f0f0f0" : "rgba(200,190,175,0.3)";
      g.beginPath();
      g.arc(i * (W / 40) + 6, y, 4, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Óxido y pintura levantada: manchas alargadas a lo largo del tubo
  for (let i = 0; i < 70; i += 1) {
    const cx = hash(i + 50) * W;
    const cy = hash(i + 150) * H;
    const rx = 14 + hash(i + 250) * 46;
    const ry = rx * (1.8 + hash(i + 350) * 3.2);
    const rust = hash(i + 450) > 0.35;
    g.save();
    g.translate(cx, cy);
    g.scale(1, ry / rx);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gradient.addColorStop(
      0,
      bump
        ? rust
          ? "rgba(0,0,0,0.35)"
          : "rgba(255,255,255,0.18)"
        : rust
          ? "rgba(150,72,30,0.5)"
          : "rgba(245,238,225,0.3)",
    );
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gradient;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
  }
  addGrain(g, W, H, bump ? 22 : 12);
}

let pipeBase: MetalMaps | null = null;
function pipeMapsBase(): MetalMaps {
  if (pipeBase) return pipeBase;
  const W = 512;
  const H = 1024;
  const make = (bump: boolean) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d");
    if (g) {
      paintPipe(g, W, H, bump);
      // El relieve en negativo sirve de rugosidad
      if (bump) {
        g.globalCompositeOperation = "difference";
        g.fillStyle = "#ffffff";
        g.fillRect(0, 0, W, H);
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 2;
    texture.colorSpace = bump ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    return texture;
  };
  pipeBase = { map: make(false), roughnessMap: make(true) };
  return pipeBase;
}

// Textura de tubería para un cilindro de esa longitud: da una vuelta al tubo y repite cada 4 unidades a lo largo. El color
// del material la tiñe (marrón óxido, gris azulado…)
export function usePipeMaps(length: number) {
  return useMemo(() => {
    const base = pipeMapsBase();
    const along = Math.max(1, length / 4);
    return {
      map: repeated(base.map, 1, along),
      roughnessMap: repeated(base.roughnessMap!, 1, along),
    };
  }, [length]);
}

// ── Roturas ─────────────────────────────────────────────────────────────────────────────────────────────────────────

let sootBase: THREE.CanvasTexture | null = null;
// Mancha de hollín y óxido que deja un chorro de vapor sobre la pared: oscura junto al agujero, con una columna que sube y
// chorreones de óxido que bajan
function sootTexture() {
  if (sootBase) return sootBase;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d");
  if (g) {
    const sx = size / 2;
    const sy = size * 0.7;
    // Halo de óxido alrededor
    const halo = g.createRadialGradient(sx, sy, 10, sx, sy, size * 0.42);
    halo.addColorStop(0, "rgba(104,46,18,0.5)");
    halo.addColorStop(1, "rgba(104,46,18,0)");
    g.fillStyle = halo;
    g.fillRect(0, 0, size, size);
    // Columna de hollín que sube desde el agujero
    for (let i = 0; i < 26; i += 1) {
      const t = i / 25;
      const cx = sx + (hash(i + 5) - 0.5) * 60 * (0.3 + t);
      const cy = sy - t * size * 0.62;
      const r = 54 - t * 28 + hash(i + 70) * 14;
      const blob = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      blob.addColorStop(0, `rgba(6,5,4,${0.5 - t * 0.38})`);
      blob.addColorStop(1, "rgba(6,5,4,0)");
      g.fillStyle = blob;
      g.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    // Núcleo negro junto al agujero
    const core = g.createRadialGradient(sx, sy, 0, sx, sy, 62);
    core.addColorStop(0, "rgba(0,0,0,0.85)");
    core.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = core;
    g.fillRect(0, 0, size, size);
    // Vetas finas de hollín hacia arriba y chorreones de óxido hacia abajo
    for (let i = 0; i < 46; i += 1) {
      const x = sx + (hash(i + 200) - 0.5) * 120;
      const length = 80 + hash(i + 300) * 240;
      const streak = g.createLinearGradient(0, sy, 0, sy - length);
      streak.addColorStop(0, "rgba(0,0,0,0.3)");
      streak.addColorStop(1, "rgba(0,0,0,0)");
      g.strokeStyle = streak;
      g.lineWidth = 1 + hash(i + 400) * 3;
      g.beginPath();
      g.moveTo(x, sy);
      g.lineTo(x + (hash(i + 500) - 0.5) * 36, sy - length);
      g.stroke();
    }
    for (let i = 0; i < 20; i += 1) {
      const x = sx + (hash(i + 600) - 0.5) * 110;
      const length = 50 + hash(i + 700) * 150;
      const drip = g.createLinearGradient(0, sy, 0, sy + length);
      drip.addColorStop(0, "rgba(128,58,24,0.24)");
      drip.addColorStop(1, "rgba(128,58,24,0)");
      g.strokeStyle = drip;
      g.lineWidth = 2 + hash(i + 800) * 3;
      g.beginPath();
      g.moveTo(x, sy);
      g.lineTo(x + (hash(i + 900) - 0.5) * 8, sy + length);
      g.stroke();
    }
  }
  sootBase = new THREE.CanvasTexture(canvas);
  sootBase.colorSpace = THREE.SRGBColorSpace;
  return sootBase;
}

// Mancha de hollín y óxido sobre una pared. `position` es el punto del agujero; la mancha sube por encima. Mira a +z (se
// gira con `rotationY` para el lado del pasillo)
export function ScorchMark({
  position,
  width = 2.4,
  rotationY = 0,
}: {
  position: Vec3;
  width?: number;
  rotationY?: number;
}) {
  const map = useMemo(() => sootTexture(), []);
  return (
    <mesh
      position={[position[0], position[1] + width * 0.2, position[2]]}
      rotation={[0, rotationY, 0]}
      raycast={() => null}
    >
      <planeGeometry args={[width, width]} />
      <meshStandardMaterial
        map={map}
        transparent
        depthWrite={false}
        roughness={1}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}

// Chapa desgarrada alrededor de un agujero: una sola lámina continua que se abre hacia fuera y termina en un borde
// irregular, quemada junto al tubo y con el metal vivo en el filo
function tornSheet(
  seed: number,
  radius: number,
  length: number,
  flare: number,
) {
  const segments = 72;
  const dark = new THREE.Color("#1d1713");
  const rust = new THREE.Color("#6e4128");
  const edge = new THREE.Color("#a39a90");
  const positions: number[] = [];
  const colors: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const k = i % segments;
    const a = (k / segments) * Math.PI * 2;
    // Cuatro desgarrones de anchura y largo distintos, en ángulos sueltos; entre ellos, un filo mellado y bajo
    let tear = 0;
    let lift = 0;
    for (let t = 0; t < 4; t += 1) {
      const at = hash(seed + t * 7) * segments;
      const gap = Math.abs(k - at);
      const width = 3 + hash(seed + t * 11) * 8;
      const pull = 1 - Math.min(gap, segments - gap) / width;
      if (pull > tear) {
        tear = pull;
        lift = hash(seed + t * 13);
      }
    }
    const len =
      length * (0.1 + tear * (0.6 + lift) + hash(seed + k + 40) * 0.16);
    const bend = flare * (0.3 + tear * lift + hash(seed + k + 80) * 0.25);
    const rows = [
      { r: radius, z: -0.02, c: dark },
      {
        r: radius + len * bend * 0.3,
        z: len * 0.6,
        c: dark.clone().lerp(rust, hash(seed + k + 120)),
      },
      {
        r: radius + len * bend,
        z: len,
        c: rust.clone().lerp(edge, hash(seed + k + 160) * 0.7),
      },
    ];
    for (const row of rows) {
      positions.push(Math.cos(a) * row.r, Math.sin(a) * row.r, row.z);
      colors.push(row.c.r, row.c.g, row.c.b);
    }
  }
  for (let i = 0; i < segments; i += 1) {
    for (let row = 0; row < 2; row += 1) {
      const a = i * 3 + row;
      const b = a + 3;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// Agujero reventado en una tubería: la chapa desgarrada se abre hacia fuera, la boca tiene fondo y al fondo brilla el calor.
// `normal` es la dirección en la que mira el agujero (por donde sale el vapor)
export function PipeLeak({
  position,
  normal,
  size = 1,
}: {
  position: Vec3;
  normal: Vec3;
  size?: number;
}) {
  const [nx, ny, nz] = normal;
  const quaternion = useMemo(
    () =>
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(nx, ny, nz).normalize(),
      ),
    [nx, ny, nz],
  );
  const crown = useMemo(
    () => tornSheet(position[0] * 7 + 3, 0.19, 0.24, 0.9),
    [position],
  );
  useEffect(() => () => crown.dispose(), [crown]);

  return (
    <group position={position} quaternion={quaternion} scale={size}>
      {/* Pintura chamuscada alrededor de la boca */}
      <mesh position={[0, 0, 0.004]} raycast={() => null}>
        <ringGeometry args={[0.17, 0.34, 28]} />
        <meshStandardMaterial color="#17100b" roughness={1} />
      </mesh>
      {/* Paredes y fondo del agujero */}
      <mesh
        position={[0, 0, -0.11]}
        rotation={[Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.19, 0.12, 0.22, 16, 1, true]} />
        <meshStandardMaterial
          color="#120d0a"
          roughness={1}
          side={THREE.BackSide}
        />
      </mesh>
      <mesh position={[0, 0, -0.2]} raycast={() => null}>
        <circleGeometry args={[0.12, 16]} />
        <meshBasicMaterial color="#020202" />
      </mesh>
      {/* Brillo de calor en el fondo */}
      <mesh position={[0, 0, -0.19]} raycast={() => null}>
        <ringGeometry args={[0.04, 0.115, 16]} />
        <meshBasicMaterial
          color="#ff7a2a"
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Esquirlas de chapa desgarrada */}
      <mesh geometry={crown} position={[0, 0, 0.005]} raycast={() => null}>
        <meshStandardMaterial
          vertexColors
          metalness={0.8}
          roughness={0.5}
          flatShading
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// Extremo roto de un tubo cortado: esquirlas de chapa desgarrada que se abren hacia fuera, con la boca oscura. `dir` es
// hacia dónde mira el extremo (+1 o -1 sobre el eje x)
export function TornEnd({
  position,
  dir,
  radius = 0.26,
  seed = 1,
}: {
  position: Vec3;
  dir: 1 | -1;
  radius?: number;
  seed?: number;
}) {
  const crown = useMemo(
    () => tornSheet(seed, radius, 0.38, 0.45),
    [seed, radius],
  );
  useEffect(() => () => crown.dispose(), [crown]);
  return (
    <group position={position} rotation={[0, (dir * Math.PI) / 2, 0]}>
      <mesh geometry={crown} raycast={() => null}>
        <meshStandardMaterial
          vertexColors
          metalness={0.8}
          roughness={0.5}
          flatShading
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, 0.004]} raycast={() => null}>
        <circleGeometry args={[radius * 0.9, 18]} />
        <meshStandardMaterial color="#050403" roughness={1} />
      </mesh>
    </group>
  );
}

export type Bolt = { p: Vec3; axis: "x" | "z" };

// Tornillos de una brida: n cabezas hexagonales en círculo sobre el disco, a una distancia `offset` de su centro
export function ringBolts(
  c: Vec3,
  radius: number,
  n: number,
  axis: "x" | "z",
  offset: number,
): Bolt[] {
  return Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const u = Math.cos(a) * radius;
    const v = Math.sin(a) * radius;
    return {
      axis,
      p:
        axis === "x"
          ? [c[0] + offset, c[1] + u, c[2] + v]
          : [c[0] + u, c[1] + v, c[2] + offset],
    };
  });
}

// Todos los tornillos en una sola malla instanciada: cientos de cabezas por el precio de un dibujo
export function Bolts({ bolts }: { bolts: Bolt[] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => {
    // Simétrico respecto a su centro: el tornillo vale igual en una cara de la brida que en la otra
    const parts = [
      new THREE.CylinderGeometry(0.068, 0.068, 0.028, 20),
      new THREE.CylinderGeometry(0.046, 0.046, 0.09, 6),
      new THREE.CylinderGeometry(0.02, 0.02, 0.13, 10),
    ];
    const merged = mergeGeometries(parts) ?? new THREE.BufferGeometry();
    parts.forEach((part) => part.dispose());
    return merged;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    const position = new THREE.Vector3();
    const scale = new THREE.Vector3(1, 1, 1);
    bolts.forEach((bolt, i) => {
      // El cilindro nace con su eje en Y: se tumba hacia el eje del disco
      euler.set(
        bolt.axis === "x" ? 0 : Math.PI / 2,
        0,
        bolt.axis === "x" ? Math.PI / 2 : 0,
      );
      quaternion.setFromEuler(euler);
      position.set(...bolt.p);
      matrix.compose(position, quaternion, scale);
      instanced.setMatrixAt(i, matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
  }, [bolts]);

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, bolts.length]}
      raycast={() => null}
    >
      <meshStandardMaterial color="#8a8078" metalness={0.95} roughness={0.38} />
    </instancedMesh>
  );
}

// Pintura roja de la válvula principal: rojo con tonos, desconchones que dejan ver el acero, vetas de desgaste por el
// roce de las manos, suciedad en las junturas y rayas finas
export function makeValvePaint() {
  const W = 1024;
  const H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (g) {
    const base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, "#c02a1c");
    base.addColorStop(0.5, "#a81f14");
    base.addColorStop(1, "#8f180f");
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    // Variaciones de tono de la pintura
    for (let i = 0; i < 90; i += 1) {
      const x = hash(i + 11) * W;
      const y = hash(i + 111) * H;
      const r = 20 + hash(i + 211) * 70;
      const gradient = g.createRadialGradient(x, y, 0, x, y, r);
      const light = hash(i + 311) > 0.5;
      gradient.addColorStop(
        0,
        light ? "rgba(255,120,90,0.16)" : "rgba(60,0,0,0.22)",
      );
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gradient;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Desconchones: la pintura salta y deja ver el acero, con un borde más oscuro alrededor
    for (let i = 0; i < 46; i += 1) {
      const x = hash(i + 411) * W;
      const y = hash(i + 511) * H;
      const r = 2 + hash(i + 611) * 7;
      g.fillStyle = "rgba(40,6,4,0.55)";
      g.beginPath();
      g.ellipse(x, y, r * 1.5, r * 1.2, hash(i) * 3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = hash(i + 711) > 0.4 ? "#5a524c" : "#3c332d";
      g.beginPath();
      g.ellipse(x, y, r, r * 0.8, hash(i) * 3, 0, Math.PI * 2);
      g.fill();
    }
    // Vetas largas de desgaste donde se agarra
    for (let i = 0; i < 38; i += 1) {
      const x = hash(i + 811) * W;
      const y = hash(i + 911) * H;
      g.strokeStyle = "rgba(220,150,130,0.16)";
      g.lineWidth = 1 + hash(i + 1011) * 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 40 + hash(i + 1111) * 160, y + (hash(i + 1211) - 0.5) * 6);
      g.stroke();
    }
    // Suciedad oscura en los bordes
    const edge = g.createLinearGradient(0, 0, 0, H);
    edge.addColorStop(0, "rgba(0,0,0,0.28)");
    edge.addColorStop(0.2, "rgba(0,0,0,0)");
    edge.addColorStop(0.8, "rgba(0,0,0,0)");
    edge.addColorStop(1, "rgba(0,0,0,0.34)");
    g.fillStyle = edge;
    g.fillRect(0, 0, W, H);
    addGrain(g, W, H, 16);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 2;
  return texture;
}

// Válvula pequeña de una tubería: volante rojo sobre un vástago, de cara a la cámara
export function PipeValve({
  position,
  axis = "z",
}: {
  position: Vec3;
  axis?: "x" | "z";
}) {
  // Con eje z el volante mira a +z (pared frontal); con eje x, a -x (pared del pasillo)
  const rotation: Vec3 = axis === "z" ? [0, 0, 0] : [0, -Math.PI / 2, 0];
  return (
    <group position={position} rotation={rotation}>
      <mesh
        position={[0, 0, 0.18]}
        rotation={[Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.06, 0.06, 0.4, 10]} />
        <meshStandardMaterial color="#9a9a96" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.4]} raycast={() => null}>
        <torusGeometry args={[0.3, 0.045, 10, 32]} />
        <meshStandardMaterial color="#b3261a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.4]} raycast={() => null}>
        <boxGeometry args={[0.6, 0.045, 0.045]} />
        <meshStandardMaterial color="#b3261a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.4]} raycast={() => null}>
        <boxGeometry args={[0.045, 0.6, 0.045]} />
        <meshStandardMaterial color="#b3261a" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}
