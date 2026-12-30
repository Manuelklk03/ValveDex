// Animaciones de reposo, carrera y ataque de infectados de Left 4 Dead y enemigos de Half-Life 2, en
// public/models/actions. Genera src/data/npc-actions.ts. Uso: node scripts/bake-npc-actions.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-npc-actions.mjs "<steamapps/common>"',
  );
const GAMES = {
  l4d: ["Left 4 Dead", "left-4-dead"],
  hl2: ["Half-Life 2", "half-life-2"],
};

// [ficha, juego, modelo, secuencias «reposo|carrera|ataque», arma, grupos de cuerpo]
const NPCS = [
  [
    "l4d-hunter",
    "l4d",
    "infected/hunter",
    "Idle_Standing_01|Run_Upper_KNIFE@auto|Melee_01",
  ],
  [
    "l4d-smoker",
    "l4d",
    "infected/smoker",
    "Idle_Upper_KNIFE|Run_Upper_KNIFE@auto|Melee_01",
  ],
  [
    "l4d-boomer",
    "l4d",
    "infected/boomer",
    "Idle_Standing|Run_Upper_KNIFE@auto|Melee_01",
  ],
  ["l4d-tank", "l4d", "infected/hulk", "Idle|Run_1@auto|Melee"],
  ["l4d-witch", "l4d", "infected/witch", "Idle_Sitting|Run@auto|Melee_01"],
  [
    "l4d-common-infected",
    "l4d",
    "infected/common_male01",
    "Idle|Run_01@auto|Melee_01",
  ],
  [
    "hl2-civil-protection",
    "hl2",
    "police",
    "pistolidle1|run_all@auto|shootp1",
    "weapons/w_pistol",
  ],
  [
    "hl2-combine-elite",
    "hl2",
    "combine_super_soldier",
    "Idle1_SMG1|RunAIMALL1@auto|shootAR2s",
    "weapons/w_irifle",
  ],
  [
    "hl2-classic-zombie",
    "hl2",
    "zombie/classic",
    "Idle01||attackA",
    null,
    "0,1",
  ],
  ["hl2-fast-zombie", "hl2", "zombie/fast", "idle|Run@auto|Melee", null, "0,1"],
  [
    "hl2-poison-zombie",
    "hl2",
    "zombie/poison",
    "Idle01|Run@auto|melee_01",
    null,
    "0,1,1,1,1,0",
  ],
  ["hl2-antlion", "hl2", "antlion", "Idle|run_all@auto|attack1"],
  ["hl2-antlion-guard", "hl2", "antlion_guard", "idle|run1@auto|fireattack"],
  [
    "hl2-classic-headcrab",
    "hl2",
    "headcrabclassic",
    "Idle01|Run1@auto|jumpattack_broadcast",
  ],
  [
    "hl2-vortigaunt-resistance",
    "hl2",
    "vortigaunt",
    "Idle01|Run_all@auto|MeleeHigh1",
  ],
];

mkdirSync("public/models/actions", { recursive: true });
const convert = (game, mod, model, out, skin, bodies = "") =>
  execFileSync(
    "node",
    [
      "scripts/source-mdl-to-glb.mjs",
      `${common}/${game}`,
      mod,
      `models/${model}.mdl`,
      out,
      ...(bodies ? [bodies] : []),
    ],
    {
      env: { ...process.env, SKIN: skin, GLB_TEXTURE_MAX: "512" },
      stdio: "pipe",
    },
  ).toString();

const rows = [];
for (const [id, mod, model, sequences, weapon, bodies] of NPCS) {
  const [game, gameId] = GAMES[mod];
  const engine = mod === "l4d" ? "l4d" : "hl2";
  const clips = sequences
    .split("|")
    .map((sequence, i) => [["idle", "run", "attack"][i], sequence])
    .filter(([, sequence]) => sequence);
  // Si una secuencia falla (no existe), se prueba sin ella
  let kept = clips;
  let done = false;
  while (kept.length && !done) {
    try {
      convert(
        game,
        engine,
        model,
        `public/models/actions/${id}.glb`,
        kept.map((c) => c.join("=")).join(","),
        bodies,
      );
      done = true;
    } catch (error) {
      const missing = String(error.stderr).match(
        /secuencia no encontrada: ([\w-]+)/,
      )?.[1];
      if (!missing) {
        console.log(
          "falla",
          id,
          String(error.stderr)
            .split("\n")
            .find((l) => l.includes("Error")),
        );
        break;
      }
      console.log(id, "sin secuencia", missing);
      kept = kept.filter(([, sequence]) => sequence.split("@")[0] !== missing);
    }
  }
  if (!done) continue;
  let armed = false;
  if (weapon) {
    try {
      convert(
        game,
        engine,
        weapon.replace("weapons/", "weapons/"),
        `public/models/actions/${id}-weapon.glb`,
        "bind",
      );
      armed = true;
    } catch {
      console.log(id, "sin arma", weapon);
    }
  }
  rows.push([id, gameId, armed, kept.map(([clip]) => clip)]);
}
writeFileSync(
  "src/data/npc-actions.ts",
  `// Generado por scripts/bake-npc-actions.mjs. © Valve
// Ficha, juego desde el que se ve, si tiene arma convertida y las animaciones disponibles
export const npcActions: [entryId: string, gameId: string, armed: boolean, clips: string[]][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(rows.length, "personajes");
