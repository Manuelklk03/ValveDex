// Animaciones de reposo, carrera y ataque de personajes de Left 4 Dead y Half-Life 2, en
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
  l4d2: ["Left 4 Dead 2", "left-4-dead-2"],
  portal2: ["Portal 2", "portal-2"],
  portal: ["Portal", "portal"],
  cstrike: ["Counter-Strike Source", "counter-strike-source"],
  csgo: ["csgo legacy", "counter-strike-global-offensive"],
  // Fichas propias de los episodios, que montan sus carpetas
  episodic: ["Half-Life 2", "half-life-2-episode-one"],
  ep2: ["Half-Life 2", "half-life-2-episode-two"],
  tf: ["Team Fortress 2", "team-fortress-2"],
};

// [ficha, juego, modelo, secuencias «reposo|carrera|ataque», arma, grupos de cuerpo]
const NPCS = [
  // Infectados de Left 4 Dead 2: el común y los poco comunes comparten animaciones
  ...[
    [
      "l4d-common-infected",
      "male_dressshirt_jeans",
      "l4d-common-infected-l4d2",
    ],
    ["l4d2-ceda-worker-infected", "male_ceda"],
    ["l4d2-clown-infected", "male_clown"],
    ["l4d2-worker-infected", "male_roadcrew"],
    ["l4d2-mud-men", "male_mud_l4d1"],
    ["l4d2-riot-infected", "male_riot"],
    ["l4d2-fallen-survivor", "male_fallen_survivor"],
    ["l4d2-jimmy-gibbs-jr", "male_jimmy"],
  ].map(([id, model, file]) => [
    id,
    "l4d2",
    `infected/common_${model}`,
    "Idle|Run_01@auto|Melee_01",
    undefined,
    undefined,
    file,
  ]),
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
  // Aliados: andan armados solo quienes llevan arma en el juego
  [
    "hl2-barney-calhoun",
    "hl2",
    "barney",
    "idle_subtle|run_all@auto|shoot_smg1",
    "weapons/w_smg1",
  ],
  ["alyx-vance", "hl2", "alyx", "idle_subtle|run_all@auto"],
  ["hl2-eli-vance", "hl2", "eli", "idle_subtle|run_all@auto"],
  ["hl2-isaac-kleiner", "hl2", "kleiner", "idle_subtle|run_all@auto"],
  ["wallace-breen", "hl2", "breen", "idle_subtle|run_all@auto"],
  ["judith-mossman", "hl2", "mossman", "idle_subtle|run_all@auto"],
  [
    "father-grigori",
    "hl2",
    "monk",
    "idle_subtle|run_all@auto|shoot_shotgun",
    "weapons/w_annabelle",
  ],
  ["d0g", "hl2", "dog", "idle01|run_all@auto"],
  // Portal 2: los robots traen además sus gestos
  [
    "portal-character-chell",
    "portal2",
    "player/chell/player",
    "portalgun_standing_idle|portalgun_run@auto",
    "weapons/w_portalgun",
  ],
  [
    "portal-character-atlas",
    "portal2",
    "player/ballbot/ballbot",
    "portalgun_standing_idle|portalgun_run@auto||noGun_standing_idle^layer_taunt_big_wave|noGun_standing_idle^layer_taunt_laugh",
    "weapons/w_portalgun",
  ],
  [
    "portal-character-p-body",
    "portal2",
    "player/eggbot/eggbot",
    "portalgun_standing_idle|portalgun_run@auto||noGun_standing_idle^layer_taunt_big_wave|noGun_standing_idle^layer_taunt_laugh",
    "weapons/w_portalgun",
  ],
  [
    "portal-enemy-sentry-turret",
    "portal2",
    "npcs/turret/turret",
    "idlealert||fire",
  ],
  // Especiales que faltaban
  [
    "l4d-charger",
    "l4d2",
    "infected/charger",
    "Idle_Upper_KNIFE|Charger_Run@auto|Idle_Upper_KNIFE^Melee_01",
  ],
  ["l4d2-jockey", "l4d2", "infected/jockey", "Standing_Idle|Run@auto"],
  ["l4d2-spitter", "l4d2", "infected/spitter", "Standing_Idle|Run@auto"],
  // Supervivientes: reposo y carrera con su fusil
  [
    "l4d-bill",
    "l4d",
    "survivors/survivor_namvet",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d-zoey",
    "l4d",
    "survivors/survivor_teenangst",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d-louis",
    "l4d",
    "survivors/survivor_manager",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d-francis",
    "l4d",
    "survivors/survivor_biker",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d2-coach",
    "l4d2",
    "survivors/survivor_coach",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d2-ellis",
    "l4d2",
    "survivors/survivor_mechanic",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d2-nick",
    "l4d2",
    "survivors/survivor_gambler",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
  [
    "l4d2-rochelle",
    "l4d2",
    "survivors/survivor_producer",
    "Idle_Standing_Rifle|Run_Rifle@auto",
    "w_models/weapons/w_rifle_m16a2",
  ],
];

// Bandos de Counter-Strike: Source, con las piernas y el torso por capas: [ficha, modelo, arma, postura].
// El reparto de armas es elección de ValveDex
for (const [name, model, weapon, hold] of [
  ["arctic-avengers", "t_arctic", "smg_mp5", "MP5"],
  ["guerrilla", "t_guerilla", "rif_ak47", "AK"],
  ["elite-crew", "t_leet", "rif_sg552", "SG552"],
  ["phoenix-connexion", "t_phoenix", "rif_ak47", "AK"],
  ["seal-team-6", "ct_urban", "rif_m4a1", "M4"],
  ["gign", "ct_gign", "rif_famas", "FAMAS"],
  ["gsg9", "ct_gsg9", "smg_mp5", "MP5"],
  ["sas", "ct_sas", "snip_awp", "AWP"],
])
  NPCS.push([
    `cs-char-${name}`,
    "cstrike",
    `player/${model}`,
    [
      `Idle_lower^Idle_Upper_${hold}`,
      `Run_lower@auto^Run_Upper_${hold}`,
      `Idle_lower^Idle_Upper_${hold}^Idle_Shoot_${hold}`,
    ].join("|"),
    `weapons/w_${weapon}`,
  ]);

// La Chell de Portal es otra que la de Portal 2 y comparte ficha: lleva archivo propio
NPCS.push([
  "portal-character-chell",
  "portal",
  "player/chell",
  "idle_PORTALGUN|Run_PORTALGUN@auto",
  "weapons/w_portalgun",
  "",
  "portal-character-chell-p1",
]);

// Bandos de Global Offensive: el juego anima a sus agentes con la marcha debajo y el torso encima
for (const [name, model, weapon] of [
  ["phoenix-connexion", "tm_phoenix", "rif_ak47"],
  ["elite-crew", "tm_leet_varianta", "rif_sg556"],
  ["seal-team-6", "ctm_st6", "rif_m4a1"],
  ["gign", "ctm_gign", "rif_famas"],
  ["gsg9", "ctm_gsg9", "smg_mp7"],
  ["sas", "ctm_sas", "rif_m4a1"],
])
  NPCS.push([
    `cs-char-${name}`,
    "csgo",
    `player/custom_player/legacy/${model}`,
    // La mezcla 4 es la del centro (mirar al frente)
    "rifle_aim_idle@4|rifle_aim_run@4^%move_r@4|rifle_aim_idle@4^rifle_fire",
    `weapons/w_${weapon}`,
    "",
    `cs-char-${name}-csgo`,
  ]);

// Resto de Half-Life 2 y sus episodios, con las secuencias que trae cada modelo
NPCS.push(
  [
    "hl2-overwatch-soldier",
    "hl2",
    "combine_soldier",
    "Idle1_SMG1|RunAIMALL1@auto|shootSMG1s",
    "weapons/w_smg1",
  ],
  ["hl2-strider", "hl2", "combine_strider", "Idle01|walk_all@auto|shoot01b"],
  ["hl2-fast-headcrab", "hl2", "headcrab", "Idle01|Run1@auto|attack"],
  [
    "hl2-poison-headcrab",
    "hl2",
    "headcrabblack",
    "Idle01|walk_All@auto|Spitattack",
  ],
  ["hl2-manhack", "hl2", "manhack", "idle|fly@auto"],
  ["hl2-sentry-gun", "hl2", "combine_turrets/floor_turret", "idlealert||fire"],
  ["hl2-combine-dropship", "hl2", "combine_dropship", "idle|hover"],
  ["hl2-stalker", "hl2", "stalker", "idle1|walk@auto"],
  ["hl2-barnacle", "hl2", "barnacle", "idle01||attack_player"],
  ["hl2-ichthyosaur", "hl2", "ichthyosaur", "idle|swim@auto|attackstart"],
  ["hl2-g-man", "hl2", "gman", "idle_subtle|walk_all@auto"],
  ["hl2-odessa-cubbage", "hl2", "odessa", "idle_subtle|run_all@auto"],
  [
    "ep1-zombine",
    "episodic",
    "zombie/zombie_soldier",
    "Idle01|Run_All@auto|attackA",
    null,
    "0,1",
  ],
  ["ep2-arne-magnusson", "ep2", "magnusson", "idle_subtle|walk_all@auto"],
  ["ep2-lone-vort", "ep2", "vortigaunt", "Idle01|Run_all@auto|MeleeHigh1"],
  ["ep2-hunter", "ep2", "hunter", "idle1|walkN@auto|shoot_minigun"],
  ["ep2-antlion-worker", "ep2", "antlion_worker", "Idle|run_all@auto|attack1"],
  [
    "portal-enemy-sentry-turret",
    "portal",
    "props/turret_01",
    "idle||fire",
    null,
    "",
    "portal-enemy-sentry-turret-p1",
  ],
);

// Robots y monstruos de Team Fortress 2
for (const [name, model, slot, weapon, swing = `attackStand_${slot}`] of [
  ["scout-robot", "scout/bot_scout", "PRIMARY", "c_models/c_scattergun"],
  [
    "giant-robots",
    "heavy_boss/bot_heavy_boss",
    "PRIMARY",
    "c_models/c_minigun/c_minigun",
  ],
  ["sentry-buster", "demo/bot_sentry_buster", "MELEE", null, "Melee_Swing"],
  [
    "soldier-robot",
    "soldier/bot_soldier",
    "PRIMARY",
    "c_models/c_rocketlauncher/c_rocketlauncher",
  ],
  [
    "pyro-robot",
    "pyro/bot_pyro",
    "PRIMARY",
    "c_models/c_flamethrower/c_flamethrower",
  ],
  [
    "demoman-robot",
    "demo/bot_demo",
    "PRIMARY",
    "c_models/c_grenadelauncher/c_grenadelauncher",
  ],
  ["heavy-robot", "heavy/bot_heavy", "PRIMARY", "c_models/c_minigun/c_minigun"],
  [
    "engineer-robot",
    "engineer/bot_engineer",
    "PRIMARY",
    "c_models/c_shotgun/c_shotgun",
  ],
  [
    "medic-robot",
    "medic/bot_medic",
    "SECONDARY",
    "c_models/c_medigun/c_medigun",
  ],
  [
    "sniper-robot",
    "sniper/bot_sniper",
    "PRIMARY",
    "c_models/c_sniperrifle/c_sniperrifle",
  ],
  [
    "spy-robot",
    "spy/bot_spy",
    "MELEE",
    "c_models/c_knife/c_knife",
    "Melee_Swing",
  ],
  ["horsemann", "headless_hatman", "ITEM1"],
  [
    "skeletons",
    "skeleton_sniper/skeleton_sniper",
    "MELEE",
    null,
    "Melee_Swing",
  ],
  ["merasmus", "merasmus/merasmus", "MELEE", null, "zap_attack"],
])
  NPCS.push([
    `tf-enemy-${name}`,
    "tf",
    `bots/${model}`,
    // Las animaciones del Demoman robot tienen la carrera «norte» al revés: la de frente es la 1
    `stand_${slot}|run_${slot}@${name === "demoman-robot" ? 1 : "auto"}|stand_${slot}^${swing}`,
    weapon && `weapons/${weapon}`,
  ]);
NPCS.push([
  "tf-enemy-tank-robot",
  "tf",
  "bots/boss_bot/boss_tank",
  "|movement",
]);

// Saxton Hale va empaquetado en tf/maps/vsh_distillery.bsp: extraer su zip y pasar la carpeta en LOOSE_DIR
NPCS.push(
  [
    "tf-char-saxton-hale",
    "tf",
    "vsh/player/saxton_hale",
    "stand_MELEE|run_MELEE@auto|stand_MELEE^AttackStand_MELEE_R",
  ],
  [
    "tf-enemy-monoculus",
    "tf",
    "props_halloween/halloween_demoeye",
    "lookaround1||firing1",
  ],
  ["tf-enemy-bombinomicon", "tf", "props_halloween/bombonomicon", "idle"],
);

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
for (const [id, mod, model, sequences, weapon, bodies, file = id] of NPCS) {
  const [game, gameId] = GAMES[mod];
  // Sin el mapa extraído no se puede reconvertir: se conserva su fila
  if (model.startsWith("vsh/") && !process.env.LOOSE_DIR) {
    console.log(id, "sin LOOSE_DIR, no se reconvierte");
    rows.push([id, gameId, false, ["idle", "run", "attack"]]);
    continue;
  }
  const engine = mod;
  const clips = sequences
    .split("|")
    .map((sequence, i) => [
      ["idle", "run", "attack", "taunt1", "taunt2"][i],
      sequence,
    ])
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
        `public/models/actions/${file}.glb`,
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
      // Fuera todo clip que la use, sea como base o como capa («base@4^%capa»)
      const rest = kept.filter(
        ([, sequence]) =>
          !sequence
            .split("^")
            .some((part) => part.replace(/^%/, "").split("@")[0] === missing),
      );
      if (rest.length === kept.length) break;
      kept = rest;
    }
  }
  if (!done) continue;
  let armed = false;
  if (weapon) {
    try {
      convert(
        game,
        engine,
        weapon,
        `public/models/actions/${file}-weapon.glb`,
        "bind",
      );
      armed = true;
    } catch {
      console.log(id, "sin arma", weapon);
    }
  }
  const row = [id, gameId, armed, kept.map(([clip]) => clip)];
  rows.push(file === id ? row : [...row, file]);
}
writeFileSync(
  "src/data/npc-actions.ts",
  `// Generado por scripts/bake-npc-actions.mjs. © Valve
// Ficha, juego desde el que se ve, si tiene arma, animaciones y, si no se llama como la ficha, el archivo
export const npcActions: [entryId: string, gameId: string, armed: boolean, clips: string[], file?: string][] = ${JSON.stringify(rows, null, 2)};
`,
);
console.log(rows.length, "personajes");
