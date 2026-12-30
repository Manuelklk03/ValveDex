// Animaciones de reposo, carrera y ataque de personajes y enemigos de Half-Life, en public/models/actions.
// También los bandos de Counter-Strike 1.6 y Condition Zero, con el arma en la mano (<ficha>-<juego>-weapon.glb).
// Genera src/data/goldsrc-actions.ts. Uso: node scripts/bake-goldsrc-actions.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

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
  // Propios de Blue Shift: el científico con la cabeza de cada uno
  ["rosenberg", "bshift/scientist", "idle1", "run", ""],
  ["simmons", "bshift/scientist", "idle1", "run", ""],
  ["walter-bennet", "bshift/scientist", "idle1", "run", ""],
];
// Cuerpo («tronco,cabeza») y piel de quienes no usan los de serie
const BODIES = {
  rosenberg: ["0,3"],
  simmons: ["0,2", "1"],
  "walter-bennet": ["0,0"],
};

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
      ...(BODIES[id] ?? []),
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
// Bandos de Counter-Strike: [ficha, modelo, arma, postura del arma]. El reparto de armas es elección de ValveDex
const SIDES = [
  ["arctic-avengers", "arctic", "mp5", "mp5"],
  ["guerrilla", "guerilla", "ak47", "ak47"],
  ["elite-crew", "leet", "sg552", "mp5"],
  ["phoenix-connexion", "terror", "ak47", "ak47"],
  ["seal-team-6", "urban", "m4a1", "rifle"],
  ["gign", "gign", "famas", "carbine"],
  ["gsg9", "gsg9", "mp5", "mp5"],
  ["sas", "sas", "awp", "rifle"],
  ["vip", "vip", "usp", "onehanded"],
  ["midwest-militia", "militia", "m3", "shotgun"],
  ["spetsnaz", "spetsnaz", "ak47", "ak47"],
];
const GAMES = [
  ["counter-strike", "cstrike", "cs16"],
  ["counter-strike-condition-zero", "czero", "cz"],
];
const sides = [];
for (const [game, folder, tag] of GAMES)
  for (const [name, model, weapon, hold] of SIDES) {
    const source = `${common}/Half-Life/${folder}/models/player/${model}/${model}.mdl`;
    if (!existsSync(source)) continue;
    const own = `${common}/Half-Life/${folder}/models/p_${weapon}.mdl`;
    const held = existsSync(own)
      ? own
      : `${common}/Half-Life/cstrike/models/p_${weapon}.mdl`;
    const id = `${name.startsWith("midwest") || name === "spetsnaz" ? "cz" : "cs"}-char-${name}`;
    const out = `public/models/actions/${id}-${tag}`;
    const run = (args, env) =>
      execFileSync("node", ["scripts/goldsrc-anim-to-glb.mjs", ...args], {
        env: { ...process.env, ...env },
        stdio: "pipe",
      });
    run([held, `${out}-weapon.glb`], {});
    // El torso apunta o dispara y la marcha mueve las piernas
    run([source, `${out}.glb`], {
      ATTACH: `Bip01 R Hand|${held}`,
      ANIM: [
        `idle=ref_aim_${hold}@0.5:16:loop`,
        `run=ref_aim_${hold}@0.5+run:16:loop`,
        `attack=ref_shoot_${hold}@0.5:16:loop`,
      ].join(","),
    });
    sides.push([id, game, `${id}-${tag}`]);
  }
writeFileSync(
  "src/data/goldsrc-actions.ts",
  `// Generado por scripts/bake-goldsrc-actions.mjs. © Valve
// Ficha y animaciones disponibles en los juegos de Half-Life con motor GoldSrc
export const goldsrcActions: [entryId: string, clips: string[]][] = ${JSON.stringify(rows, null, 2)};

// Bandos de Counter-Strike: ficha, juego y archivo; todos van armados y con reposo, carrera y ataque
export const counterStrikeActions: [entryId: string, gameId: string, file: string][] = ${JSON.stringify(sides, null, 2)};
`,
);
console.log(rows.length, "personajes,", sides.length, "bandos");
