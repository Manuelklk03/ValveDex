// Comprime en el sitio los .glb de las escenas con meshopt (ver scripts/lib/meshopt-glb.mjs). Es idempotente: lo ya comprimido
// se deja como está.
// Uso: node scripts/compress-scene-models.mjs [carpeta...]    (por defecto, public/models/scenes)
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { compressGlb } from "./lib/meshopt-glb.mjs";

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(path).isDirectory()) return files(path);
    return path.endsWith(".glb") ? [path] : [];
  });

let before = 0;
let after = 0;
for (const dir of process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["public/models/scenes"]) {
  for (const file of files(dir)) {
    const input = readFileSync(file);
    const output = await compressGlb(input);
    if (output !== input) writeFileSync(file, output);
    before += input.length;
    after += output.length;
  }
}
console.log(
  `${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`,
);
