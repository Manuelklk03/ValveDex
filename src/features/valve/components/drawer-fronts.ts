import * as THREE from "three";

// Frente de cada cajón del archivero, ambientado en su saga. Todo se pinta aquí: sin imágenes que descargar. El centro
// queda tranquilo para la cartulina con el nombre y el tirador
const W = 1024;
const H = 256;
type Painter = (g: CanvasRenderingContext2D, random: () => number) => void;

const fill = (
  g: CanvasRenderingContext2D,
  color: string,
  x = 0,
  y = 0,
  w = W,
  h = H,
) => {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
};

const ring = (
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
) => {
  g.save();
  g.shadowColor = color;
  g.shadowBlur = 30;
  g.strokeStyle = color;
  g.lineWidth = 16;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
};

const stencil = (
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
) => {
  g.fillStyle = color;
  g.font = `800 ${size}px Impact, "Arial Black", sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, x, y);
};

const PAINTERS: Record<string, Painter> = {
  // Black Mesa: chapa gris con franjas de peligro a los lados y la lambda
  "half-life": (g) => {
    fill(g, "#3b3f44");
    for (const x of [0, W - 120]) {
      g.save();
      g.beginPath();
      g.rect(x, 0, 120, H);
      g.clip();
      fill(g, "#e08a1e", x, 0, 120);
      g.fillStyle = "#17130c";
      for (let i = -H; i < 120 + H; i += 56) {
        g.beginPath();
        g.moveTo(x + i, H);
        g.lineTo(x + i + 28, H);
        g.lineTo(x + i + 28 + H, 0);
        g.lineTo(x + i + H, 0);
        g.fill();
      }
      g.restore();
    }
    g.strokeStyle = "#f39a2e";
    g.lineWidth = 9;
    g.beginPath();
    g.arc(195, 128, 56, 0, Math.PI * 2);
    g.stroke();
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#f39a2e";
    g.font = "700 92px Georgia, serif";
    g.fillText("λ", 195, 126);
    stencil(g, "SECTOR C", 790, 196, 30, "#d9c9ad");
  },
  // Aperture: paneles blancos, juntas y los dos portales
  portal: (g) => {
    fill(g, "#d9dee2");
    g.strokeStyle = "#8b949c";
    g.lineWidth = 3;
    for (let x = 0; x <= W; x += 128) g.strokeRect(x, -2, 128, H + 4);
    g.strokeRect(-2, H / 2, W + 4, H);
    ring(g, 150, 128, 46, 96, "#2f9bf0");
    ring(g, W - 150, 128, 46, 96, "#f7922f");
    stencil(g, "APERTURE", W / 2, 224, 26, "#4a545c");
  },
  // Mann Co.: tablones pintados, mitad roja y mitad azul
  "team-fortress": (g, random) => {
    fill(g, "#8f3b32", 0, 0, W / 2);
    fill(g, "#3f6180", W / 2, 0, W / 2);
    for (let y = 0; y < H; y += 64) {
      fill(g, "rgb(0 0 0 / 0.35)", 0, y, W, 4);
      for (let i = 0; i < 26; i++)
        fill(
          g,
          `rgb(0 0 0 / ${0.08 + random() * 0.14})`,
          random() * W,
          y + 8 + random() * 48,
          40 + random() * 130,
          2,
        );
    }
    stencil(g, "RED", 150, 128, 92, "#f1e3c6");
    stencil(g, "BLU", W - 150, 128, 92, "#f1e3c6");
    stencil(g, "MANN CO.", W / 2, 226, 28, "#f1e3c6");
  },
  // Camuflaje de desierto con la mira y el plantado de la bomba
  "counter-strike": (g, random) => {
    fill(g, "#8d7c58");
    for (const color of ["#5f5a3c", "#b6a276", "#4a3f2a"])
      for (let i = 0; i < 26; i++) {
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(
          random() * W,
          random() * H,
          30 + random() * 80,
          14 + random() * 34,
          random() * 3,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    g.strokeStyle = "#14130f";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(160, 128, 62, 0, Math.PI * 2);
    for (const [x, y] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      g.moveTo(160 + x * 24, 128 + y * 24);
      g.lineTo(160 + x * 96, 128 + y * 96);
    }
    g.stroke();
    fill(g, "#14130f", W - 210, 76, 132, 104);
    stencil(g, "A", W - 144, 130, 84, "#e8d9a8");
  },
  // Refugio: hormigón sucio, la mano verde y cinta de evacuación
  "left-4-dead": (g, random) => {
    fill(g, "#4c4f48");
    for (let i = 0; i < 2600; i++)
      fill(
        g,
        `rgb(0 0 0 / ${random() * 0.25})`,
        random() * W,
        random() * H,
        2 + random() * 5,
        2 + random() * 5,
      );
    for (let i = 0; i < 9; i++) {
      g.fillStyle = `rgb(120 14 10 / ${0.45 + random() * 0.4})`;
      g.beginPath();
      g.arc(
        W - 250 + random() * 200,
        30 + random() * 190,
        3 + random() * 20,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    g.fillStyle = "#9bbd3a";
    g.beginPath();
    g.ellipse(165, 168, 44, 50, 0, 0, Math.PI * 2);
    g.fill();
    // cuatro dedos, los supervivientes
    for (const [x, y, angle] of [
      [118, 92, -0.45],
      [148, 66, -0.14],
      [184, 66, 0.14],
      [214, 92, 0.45],
    ]) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      g.beginPath();
      g.roundRect(-13, -36, 26, 82, 13);
      g.fill();
      g.restore();
    }
    g.save();
    g.translate(W - 150, 128);
    g.rotate(-0.16);
    fill(g, "#d8b021", -190, -26, 380, 52);
    stencil(g, "EVAC · EVAC · EVAC", 0, 2, 28, "#1a160a");
    g.restore();
  },
};

export function makeDrawerFront(slug: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d")!;
  // Azar fijo: el mismo cajón se pinta igual cada vez
  let seed = slug.length * 977;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  (PAINTERS[slug] ?? ((context) => fill(context, "#39414b")))(g, random);
  // Canto gastado alrededor
  g.strokeStyle = "rgb(0 0 0 / 0.55)";
  g.lineWidth = 14;
  g.strokeRect(0, 0, W, H);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
