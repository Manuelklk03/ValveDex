// Animaciones de reposo, carrera y ataque de personajes y enemigos de Half-Life, en public/models/actions.
// Genera src/data/goldsrc-actions.ts. Uso: node scripts/bake-goldsrc-actions.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-goldsrc-actions.mjs "<steamapps/common>"',
  );

// [ficha, modelo, reposo, carrera, ataque]
const NPCS = [
  ["zombie", "zombie", "idle1", "walk", "attack1"],
  ["headcrab", "headcrab", "idle1", "run", "jump"],
  ["houndeye", "houndeye", "idle1", "run", "attack"],
  ["bullsquid", "bullsquid", "idle", "run", "bite"],
  ["vortigaunt", "islave", "idle1", "run1", "attack1"],
  ["alien-grunt", "agrunt", "idle1", "run", "quickshoot"],
  ["alien-controller", "controller", "idle2", "run", "attack1"],
  ["gargantua", "garg", "idle1", "run", "Attack"],
  ["hecu-marine", "hgrunt", "idle1", "run", "standing_mp5"],
  ["female-assassin", "hassassin", "idle1", "run", "shoot"],
  ["black-mesa-security-guards", "barney", "idle1", "run", "shootgun"],
  ["barney-calhoun", "barney", "idle1", "run", "shootgun"],
  ["black-mesa-scientists", "scientist", "idle1", "run", ""],
];

mkdirSync("public/models/actions", { recursive: true });
const rows = [];
for (const [id, model, ...sequences] of NPCS) {
  const clips = sequences
    .map((sequence, i) => [["idle", "run", "attack"][i], sequence])
    .filter(([, sequence]) => sequence);
  execFileSync(
    "node",
    [
      "scripts/goldsrc-anim-to-glb.mjs",
      `${common}/Half-Life/valve/models/${model}.mdl`,
      `public/models/actions/${id}.glb`,
    ],
    {
      env: {
        ...process.env,
        ANIM: clips
          .map(([clip, sequence]) => `${clip}=${sequence}@0:16:loop`)
          .join(","),
      },
      stdio: "pipe",
    },
  );
  rows.push([id, clips.map(([clip]) => clip)]);
}
writeFileSync(
  "src/data/goldsrc-actions.ts",
  `// Generado por scripts/bake-goldsrc-actions.mjs. © Valve
// Ficha y animaciones disponibles en los juegos de Half-Life con motor GoldSrc
export const goldsrcActions: [entryId: string, clips: string[]][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(rows.length, "personajes");
