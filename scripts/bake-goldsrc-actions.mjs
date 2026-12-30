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
  // Propios de Opposing Force (carpeta «gearbox»)
  ["shock-trooper", "gearbox/strooper", "idle1", "run", "standing_mp5"],
  ["voltigore", "gearbox/voltigore", "idle1", "run", ""],
  ["gonome", "gearbox/gonome", "idle1", "runlong", "attack1"],
  ["male-assassin", "gearbox/massn", "idle1", "run", "standing_mp5"],
  ["pit-worm", "gearbox/pit_worm_up", "idle", "", "attack"],
  ["gene-worm", "gearbox/geneworm", "idle", "", "melee1"],
  ["pit-drone", "gearbox/pit_drone", "idle", "run", "bite"],
  ["otis", "gearbox/otis", "idle1", "run", "shootgun"],
  ["drill-sergeant-barnes", "gearbox/drill", "idle1", "run", ""],
  ["hecu-ally-grunt", "gearbox/hgrunt_opfor", "idle1", "run", "standing_mp5"],
  ["hecu-medic", "gearbox/hgrunt_medic", "idle1", "run", "standing_mp5"],
  ["hecu-engineer", "gearbox/hgrunt_torch", "idle1", "run", "standing_mp5"],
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
      `${common}/Half-Life/${model.includes("/") ? model.replace("/", "/models/") : `valve/models/${model}`}.mdl`,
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
