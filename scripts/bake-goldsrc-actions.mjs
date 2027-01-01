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
  ["barnacle", "barnacle", "idle1", "", "attack1"],
  ["ichthyosaur", "icky", "idle", "swim", "bite_r"],
  ["tentacle", "tentacle2", "Floor_Idle", "", "Floor_Strike"],
  ["leech", "leech", "hover", "swim", "attack"],
  ["baby-headcrab", "baby_headcrab", "idle1", "run", "jump"],
  ["sentry-gun", "sentry", "spin", "", "fire"],
  ["automatic-turret", "turret", "spin", "", "fire"],
  ["g-man", "gman", "idle01", "walk", ""],
  ["gonarch", "big_mom", "idle1", "walk", "claw"],
  ["nihilanth", "nihilanth", "float", "walk_f", "attack1"],
  ["hecu-ally-saw", "gearbox/hgrunt_opfor", "idle1", "run", "standing_saw"],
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
const armed = [];
// Jugador con su arma: el torso apunta o dispara y la marcha mueve las piernas
function bakeArmed(id, game, tag, source, held, hold, gait = "run", env = {}) {
  const file = `${id}-${tag}`;
  const run = (args, extra) =>
    execFileSync("node", ["scripts/goldsrc-anim-to-glb.mjs", ...args], {
      env: { ...process.env, ...extra },
      stdio: "pipe",
    });
  run([held, `public/models/actions/${file}-weapon.glb`], {});
  run([source, `public/models/actions/${file}.glb`], {
    ...env,
    ATTACH: `Bip01 R Hand|${held}`,
    ANIM: [
      `idle=ref_aim_${hold}@0.5:16:loop`,
      `run=ref_aim_${hold}@0.5+${gait}:16:loop`,
      `attack=ref_shoot_${hold}@0.5:16:loop`,
    ].join(","),
  });
  armed.push([id, game, file]);
}
const player = (folder, model) =>
  `${common}/Half-Life/${folder}/models/player/${model}/${model}.mdl`;

for (const [game, folder, tag] of GAMES)
  for (const [name, model, weapon, hold] of SIDES) {
    const source = player(folder, model);
    if (!existsSync(source)) continue;
    const own = `${common}/Half-Life/${folder}/models/p_${weapon}.mdl`;
    const held = existsSync(own)
      ? own
      : `${common}/Half-Life/cstrike/models/p_${weapon}.mdl`;
    const id = `${name.startsWith("midwest") || name === "spetsnaz" ? "cz" : "cs"}-char-${name}`;
    bakeArmed(id, game, tag, source, held, hold);
  }

// Clases de Team Fortress Classic, en RED: [ficha, modelo, arma, postura]
const CLASSES = [
  ["scout", "scout", "nailgun", "mp5"],
  ["soldier", "soldier", "rpg", "rpg"],
  ["sniper", "sniper", "sniper", "autosniper"],
  ["demoman", "demo", "glauncher", "shotgun"],
  ["medic", "medic", "snailgun", "mp5"],
  ["heavy", "hvyweapon", "mini", "AC"],
  ["pyro", "pyro", "egon", "egon"],
  ["spy", "spy", "spygun", "onehanded"],
  ["engineer", "engineer", "spanner", "crowbar"],
  ["civilian", "civilian", "umbrella", "crowbar"],
];
for (const [name, model, weapon, hold] of CLASSES)
  bakeArmed(
    `tfc-class-${name}`,
    "team-fortress-classic",
    "tfc",
    player("tfc", model),
    `${common}/Half-Life/tfc/models/p_${weapon}.mdl`,
    hold,
    // En TFC «run» es un relleno de dos fotogramas
    "run2",
    { TEAM: "red" },
  );
// Deleted Scenes: cada modelo trae el arma puesta y sus propias secuencias
const DS = [
  [
    "cz-char-midwest-militia",
    "militia",
    "combatidle",
    "combat_run_primary",
    "shootcycle_tmp",
  ],
  [
    "cz-char-spetsnaz",
    "spetsnaz",
    "combatidle",
    "combat_run_primary",
    "shootcycle_tmp",
  ],
  [
    "cz-char-swat",
    "seal",
    "combatidle",
    "combat_run_primary",
    "shootcycle_tmp",
  ],
  [
    "cz-char-akunin",
    "Asian_Punk",
    "combatidle",
    "combat_run_primary",
    "shootcycle_tmp",
  ],
  [
    "cz-char-moses-sepulveda",
    "drug_lord",
    "combatidle",
    "run",
    "shootcycle_tmp",
  ],
  ["cz-char-kidotai", "jap_cop_scientist", "idle1", "run", ""],
];
const scenes = [];
for (const [id, model, ...sequences] of DS) {
  const source = `${common}/Half-Life/czeror/models/${model}.mdl`;
  if (!existsSync(source)) continue;
  const clips = sequences
    .map((sequence, i) => [["idle", "run", "attack"][i], sequence])
    .filter(([, sequence]) => sequence);
  execFileSync(
    "node",
    [
      "scripts/goldsrc-anim-to-glb.mjs",
      source,
      `public/models/actions/${id}-ds.glb`,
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
  scenes.push([
    id,
    "counter-strike-condition-zero-deleted-scenes",
    `${id}-ds`,
    clips.map(([clip]) => clip),
  ]);
}
writeFileSync(
  "src/data/goldsrc-actions.ts",
  `// Generado por scripts/bake-goldsrc-actions.mjs. © Valve
// Ficha y animaciones disponibles en los juegos de Half-Life con motor GoldSrc
export const goldsrcActions: [entryId: string, clips: string[]][] = ${JSON.stringify(rows, null, 2)};

// Bandos de Counter-Strike y clases de Team Fortress Classic: ficha, juego y archivo; armados y con reposo, carrera y ataque
export const armedActions: [entryId: string, gameId: string, file: string][] = ${JSON.stringify(armed, null, 2)};

// Deleted Scenes: ficha, juego, archivo y animaciones
export const sceneActions: [entryId: string, gameId: string, file: string, clips: string[]][] = ${JSON.stringify(scenes, null, 2)};
`,
);
console.log(rows.length, "personajes,", armed.length, "armados");
