// Mapas de desgaste de las skins de Counter-Strike, uno por arma, a partir de las texturas de CS:GO: la pintura se
// salta antes en los cantos (canal G de la oclusión) y con el dibujo de arañazos compartido. Se guardan ecualizados:
// con un desgaste f se pierde la pintura de los píxeles cuyo valor es menor que f.
// Uso: node scripts/bake-wear-masks.mjs <steamapps/common>
import { createRequire } from "node:module";
import { mkdirSync, readdirSync } from "node:fs";
import { openVpk } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const root = process.argv[2];
if (!root)
  throw new Error("Uso: node scripts/bake-wear-masks.mjs <steamapps/common>");
const vpk = openVpk(`${root}/csgo legacy/csgo/pak01_dir.vpk`);
const base = "materials/models/weapons/customization";
const SIZE = 512;

async function channel(path, index) {
  const { width, height, rgba } = decodeVtf(vpk.read(path));
  return sharp(Buffer.from(rgba), { raw: { width, height, channels: 4 } })
    .extractChannel(index)
    .resize(SIZE, SIZE)
    .raw()
    .toBuffer();
}

const wear = await channel(`${base}/shared/paint_wear.vtf`, 0);
// La carpeta del juego no siempre se llama como el arma
const names = {
  m4a1_silencer: "rif_m4a1_s",
  usp_silencer: "pist_223",
  glock: "pist_glock18",
  elite: "pist_elite",
  cz75a: "pist_cz_75",
  m249: "mach_m249para",
};
const folders = [
  ...new Set(
    [...vpk.files.keys()]
      .map((k) => k.match(/customization\/([^/]+)\/\1_ao\.vtf$/)?.[1])
      .filter(Boolean),
  ),
];

mkdirSync("public/models/skins/wear", { recursive: true });
for (const file of readdirSync("public/models/skins").filter((f) =>
  f.endsWith(".glb"),
)) {
  const weapon = file.slice(0, -4);
  // Los cuchillos tienen la carpeta con su mismo nombre
  const folder =
    names[weapon] ??
    folders.find((f) => f === weapon || f.endsWith(`_${weapon}`));
  if (!folder || !folders.includes(folder)) {
    console.log("sin máscara", weapon);
    continue;
  }
  const edges = await channel(`${base}/${folder}/${folder}_ao.vtf`, 1);
  const resistance = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < resistance.length; i++) {
    // El dibujo de arañazos se repite 2,1 veces, como en el material del juego
    const x = Math.floor((i % SIZE) * 2.1) % SIZE;
    const y = Math.floor(Math.floor(i / SIZE) * 2.1) % SIZE;
    resistance[i] =
      (wear[y * SIZE + x] / 255) * (1 - 0.65 * (edges[i] / 255)) + i * 1e-12;
  }
  const order = Array.from(resistance.keys()).sort(
    (a, b) => resistance[a] - resistance[b],
  );
  const map = Buffer.alloc(SIZE * SIZE);
  order.forEach(
    (pixel, rank) => (map[pixel] = Math.floor((rank * 256) / order.length)),
  );
  await sharp(map, { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .webp({ quality: 80 })
    .toFile(`public/models/skins/wear/${weapon}.webp`);
}
