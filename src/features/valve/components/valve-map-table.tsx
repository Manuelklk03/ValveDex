"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Píxeles de la carta por unidad de mesa
const PPU = 36;
const GOLD = "#b79a58";

// El tablero de la mesa: una carta náutica con cuadrícula, la escala de coordenadas alrededor del mapa, una rosa de los
// vientos y el rótulo. El mapa (terreno y mar) tapa su centro; aquí solo se ve el borde, así que todo el detalle va en él
function makeChart(tw: number, td: number, mw: number, md: number) {
  const W = Math.round(tw * PPU);
  const H = Math.round(td * PPU);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (g) {
    const base = g.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, "#0e1526");
    base.addColorStop(1, "#070a12");
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    // Cuadrícula: fina cada unidad y marcada cada cuatro
    for (let u = 0; u <= tw; u += 1) {
      g.strokeStyle =
        u % 4 === 0 ? "rgba(140,170,210,0.16)" : "rgba(140,170,210,0.06)";
      g.lineWidth = u % 4 === 0 ? 2 : 1;
      g.beginPath();
      g.moveTo(u * PPU, 0);
      g.lineTo(u * PPU, H);
      g.stroke();
    }
    for (let v = 0; v <= td; v += 1) {
      g.strokeStyle =
        v % 4 === 0 ? "rgba(140,170,210,0.16)" : "rgba(140,170,210,0.06)";
      g.lineWidth = v % 4 === 0 ? 2 : 1;
      g.beginPath();
      g.moveTo(0, v * PPU);
      g.lineTo(W, v * PPU);
      g.stroke();
    }
    // Rectángulo del mapa y su doble filete dorado
    const mX = ((tw - mw) / 2) * PPU;
    const mY = ((td - md) / 2) * PPU;
    const mapW = mw * PPU;
    const mapH = md * PPU;
    g.strokeStyle = GOLD;
    g.lineWidth = 3;
    g.strokeRect(mX - 7, mY - 7, mapW + 14, mapH + 14);
    g.globalAlpha = 0.5;
    g.lineWidth = 1;
    g.strokeRect(mX - 16, mY - 16, mapW + 32, mapH + 32);
    g.globalAlpha = 1;
    // Marcas de graduación hacia fuera del mapa, con las mayores numeradas
    g.strokeStyle = GOLD;
    g.fillStyle = GOLD;
    g.lineWidth = 2;
    g.font = "bold 20px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i <= mw * 2; i += 1) {
      const x = mX + (i / 2) * PPU;
      const major = i % 8 === 0;
      const len = major ? 16 : i % 2 === 0 ? 10 : 6;
      g.beginPath();
      g.moveTo(x, mY - 16);
      g.lineTo(x, mY - 16 - len);
      g.moveTo(x, mY + mapH + 16);
      g.lineTo(x, mY + mapH + 16 + len);
      g.stroke();
      if (major) {
        const letter = String.fromCharCode(65 + Math.min(i / 8, 25));
        g.fillText(letter, x, mY - 42);
        g.fillText(letter, x, mY + mapH + 42);
      }
    }
    for (let i = 0; i <= md * 2; i += 1) {
      const y = mY + (i / 2) * PPU;
      const major = i % 8 === 0;
      const len = major ? 16 : i % 2 === 0 ? 10 : 6;
      g.beginPath();
      g.moveTo(mX - 16, y);
      g.lineTo(mX - 16 - len, y);
      g.moveTo(mX + mapW + 16, y);
      g.lineTo(mX + mapW + 16 + len, y);
      g.stroke();
      if (major) {
        g.fillText(String(i / 8 + 1), mX - 44, y);
        g.fillText(String(i / 8 + 1), mX + mapW + 44, y);
      }
    }
    // Rótulo del atlas en el margen inferior
    g.font = "bold 26px sans-serif";
    if ("letterSpacing" in g) g.letterSpacing = "8px";
    g.fillText("ATLAS DE UNIVERSOS · VALVE", W / 2, H - mY / 2 + 6);
    if ("letterSpacing" in g) g.letterSpacing = "0px";
    // Rosa de los vientos en la esquina superior derecha
    const cx = W - mX / 2;
    const cy = mY / 2;
    const r = Math.min(mX, mY) * 0.42;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.stroke();
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
      const long = k % 2 === 0;
      const tip = r * (long ? 1.25 : 0.8);
      g.fillStyle = k === 0 ? "#e8d28a" : GOLD;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * tip, cy + Math.sin(a) * tip);
      g.lineTo(
        cx + Math.cos(a + 0.28) * r * 0.22,
        cy + Math.sin(a + 0.28) * r * 0.22,
      );
      g.lineTo(
        cx + Math.cos(a - 0.28) * r * 0.22,
        cy + Math.sin(a - 0.28) * r * 0.22,
      );
      g.closePath();
      g.fill();
    }
    g.fillStyle = "#e8d28a";
    g.font = "bold 22px sans-serif";
    g.fillText("N", cx, cy - r * 1.25 - 14);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Esquineras y barras del marco
const BRASS = { color: "#98814f", metalness: 0.85, roughness: 0.4 } as const;
const BRASS_DARK = {
  color: "#6a5834",
  metalness: 0.85,
  roughness: 0.45,
} as const;

// La mesa del mapa: tablero de carta náutica, marco de latón con esquineras, peana y un resplandor debajo
export function MapTable({
  tx,
  tz,
  tw,
  td,
  mw,
  md,
  glow,
}: {
  tx: number;
  tz: number;
  tw: number;
  td: number;
  mw: number;
  md: number;
  glow: THREE.Texture;
}) {
  const chart = useMemo(() => makeChart(tw, td, mw, md), [tw, td, mw, md]);
  useEffect(() => () => chart.dispose(), [chart]);
  const bar = 0.5;
  const top = 0.08;
  const height = 0.5;
  const y = top - height / 2;

  return (
    <group>
      {/* Tablero */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[tx, -0.34, tz]}>
        <planeGeometry args={[tw, td]} />
        <meshStandardMaterial map={chart} roughness={0.6} metalness={0.4} />
      </mesh>
      {/* Marco de latón: cuatro barras y cuatro esquineras con su remache */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[tx, y, tz + side * (td / 2 + bar / 2)]}>
            <boxGeometry args={[tw + bar * 2, height, bar]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position={[tx + side * (tw / 2 + bar / 2), y, tz]}>
            <boxGeometry args={[bar, height, td]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        </group>
      ))}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <group
          key={`${sx}${sz}`}
          position={[
            tx + sx * (tw / 2 + bar / 2),
            0,
            tz + sz * (td / 2 + bar / 2),
          ]}
        >
          <mesh position={[0, y + 0.04, 0]}>
            <boxGeometry args={[bar * 1.7, height + 0.18, bar * 1.7]} />
            <meshStandardMaterial {...BRASS_DARK} />
          </mesh>
          <mesh position={[0, top + 0.16, 0]}>
            <cylinderGeometry args={[0.16, 0.2, 0.12, 12]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
        </group>
      ))}
      {/* Filete luminoso en el canto interior del marco */}
      {[-1, 1].map((side) => (
        <group key={`glow${side}`}>
          <mesh position={[tx, top + 0.005, tz + side * (td / 2 + 0.02)]}>
            <boxGeometry args={[tw, 0.02, 0.04]} />
            <meshBasicMaterial color="#e8c46a" toneMapped={false} />
          </mesh>
          <mesh position={[tx + side * (tw / 2 + 0.02), top + 0.005, tz]}>
            <boxGeometry args={[0.04, 0.02, td]} />
            <meshBasicMaterial color="#e8c46a" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Cuerpo de la mesa y peana */}
      <mesh position={[tx, -0.74, tz]}>
        <boxGeometry args={[tw + bar * 2, 0.7, td + bar * 2]} />
        <meshStandardMaterial
          color="#10131b"
          metalness={0.8}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[tx, -1.9, tz]}>
        <boxGeometry args={[tw - 6, 1.7, td - 6]} />
        <meshStandardMaterial color="#0b0d13" metalness={0.8} roughness={0.5} />
      </mesh>
      {/* Resplandor bajo la mesa */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[tx, -3.2, tz]}
        raycast={() => null}
      >
        <planeGeometry args={[tw * 1.5, td * 1.6]} />
        <meshBasicMaterial
          map={glow}
          color="#4a6a9a"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
