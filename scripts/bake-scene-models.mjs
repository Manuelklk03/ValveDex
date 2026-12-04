// Hornea los modelos animados de las escenas de la mesa-mapa de Universos (public/models/scenes/<universo>/).
// Cada modelo sale con sus clips como objetivos de morfado (ver scripts/source-mdl-to-glb.mjs, variable ANIM).
// Uso: node scripts/bake-scene-models.mjs <universo> [filtro]    (por ahora: l4d)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { compressGlb } from "./lib/meshopt-glb.mjs";

const STEAM = "H:/SteamLibrary/steamapps/common";
const [universe, filter] = process.argv.slice(2);

// Un infiernado común corre y cae; un superviviente apunta con el arma de su pose de reposo
const COMMON = "run=Run_01@auto:8:loop,fall=Fall_01:8";
// Un superviviente: apuntar (pose fija), disparar (aditiva sobre la pose de apuntar) y recargar (capa de brazos)
const survivorClips = (idle, shoot, reload) =>
  `aim=Idle_Standing_${idle}:1,` +
  `shoot=Shoot_Standing_${shoot}+Idle_Standing_${idle}:6:loop,` +
  `reload=Reload_Standing_${reload}+Idle_Standing_${idle}:10`;
const jobs = {
  l4d: [
    ...[
      [
        "bill",
        "survivor_namvet",
        "w_rifle_m16a2",
        "Rifle",
        "Rifle",
        "Rifle_layer",
      ],
      ["zoey", "survivor_teenangst", "w_smg_uzi", "SMG", "SMG", "SMG_layer"],
      [
        "louis",
        "survivor_manager",
        "w_autoshot_m4super",
        "PumpShotgun",
        "XM1014",
        "PumpShotgun_start",
      ],
      [
        "francis",
        "survivor_biker",
        "w_shotgun",
        "PumpShotgun",
        "PumpShotgun",
        "PumpShotgun_start",
      ],
    ].map(([name, model, weapon, idle, shoot, reload]) => ({
      out: `l4d1-${name}`,
      game: "left 4 dead",
      mod: "l4d",
      model: `survivors/${model}`,
      anim: survivorClips(idle, shoot, reload),
      attach: `models/w_models/weapons/${weapon}.mdl`,
    })),
    ...[
      "common_male01",
      "common_female01",
      "common_police_male01",
      "common_worker_male01",
    ].map((name) => ({
      out: `l4d1-${name}`,
      game: "left 4 dead",
      mod: "l4d",
      model: `infected/${name}`,
      anim: COMMON,
      texture: 256,
    })),
    ...[
      ["hunter", "run=Run_Upper_KNIFE@auto:8:loop,fall=deathpose_front:4"],
      ["smoker", "run=Run_Upper_KNIFE@auto:8:loop,fall=deathpose_front:4"],
      ["boomer", "run=Run_Upper_KNIFE@auto:8:loop,fall=deathpose_front:4"],
      ["hulk", "run=Run_1@auto:8:loop,fall=deathpose_front:4"],
    ].map(([name, anim]) => ({
      out: `l4d1-${name}`,
      game: "left 4 dead",
      mod: "l4d",
      model: `infected/${name}`,
      anim,
    })),
    ...[
      [
        "coach",
        "survivor_coach",
        "w_shotgun_spas",
        "PumpShotgun",
        "XM1014",
        "PumpShotgun_start",
      ],
      [
        "ellis",
        "survivor_mechanic",
        "w_rifle_ak47",
        "Rifle",
        "Rifle",
        "Rifle_layer",
      ],
      [
        "nick",
        "survivor_gambler",
        "w_pistol_a",
        "Pistol",
        "PISTOL",
        "Pistol_layer",
      ],
      ["rochelle", "survivor_producer", "w_smg_uzi", "SMG", "SMG", "SMG_layer"],
    ].map(([name, model, weapon, idle, shoot, reload]) => ({
      out: `l4d2-${name}`,
      game: "Left 4 Dead 2",
      mod: "l4d2",
      model: `survivors/${model}`,
      anim: survivorClips(idle, shoot, reload),
      attach: `models/w_models/weapons/${weapon}.mdl`,
    })),
    ...[
      ["hunter", "run=Run_Upper_KNIFE@auto:8:loop,fall=ragdoll:1"],
      ["smoker", "run=Run_Upper_KNIFE@auto:8:loop,fall=deathpose_front:4"],
      ["boomer", "run=Run_Upper_KNIFE@auto:8:loop,fall=deathpose_front:4"],
      ["hulk", "run=Run_1@auto:8:loop,fall=deathpose_front:4"],
      ["charger", "run=Charger_Run@auto:8:loop,fall=ragdoll:1"],
      ["jockey", "run=Run@auto:8:loop,fall=ragdoll:1"],
      ["spitter", "run=Run@auto:8:loop,fall=ragdoll:1"],
    ].map(([name, anim]) => ({
      out: `l4d2-${name}`,
      game: "Left 4 Dead 2",
      mod: "l4d2",
      model: `infected/${name}`,
      anim,
    })),
  ],
};

// Counter-Strike: Source. Los jugadores combinan piernas (Run_lower…) y torso por arma (Run_Upper_AK…); disparar es aditivo
const csPlayer = (model, set, weapon, role) => ({
  out: `cs-${model}-${role}`,
  game: "Counter-Strike Source",
  mod: "cstrike",
  model: `player/${model}`,
  attach: `models/weapons/${weapon}.mdl`,
  anim:
    role === "c4"
      ? [
          "aim=Idle_Upper_C4+Idle_lower:1",
          "run=Run_Upper_C4+~Run_lower@auto:6:loop",
          "plant=Crouch_Idle_Shoot_C4+Crouch_Idle_Upper_C4+Crouch_Idle_Lower:10",
          "die=deathpose_front:4",
          "die_back=deathpose_back:4",
        ].join(",")
      : [
          `aim=Idle_Upper_${set}+Idle_lower:1`,
          `run=Run_Upper_${set}+~Run_lower@auto:6:loop`,
          `shoot=Idle_Shoot_${set}+Idle_Upper_${set}+Idle_lower:4:loop`,
          `crouch=Crouch_Idle_Upper_${set}+Crouch_Idle_Lower:1`,
          "die=deathpose_front:4",
          "die_back=deathpose_back:4",
        ].join(","),
});
jobs.cs = [
  ...[
    ["ct_urban", "t_phoenix"],
    ["ct_gign", "t_leet"],
    ["ct_sas", "t_arctic"],
    ["ct_gsg9", "t_guerilla"],
  ].flatMap(([ct, t]) => [
    csPlayer(ct, "M4", "w_rif_m4a1", "rifle"),
    csPlayer(t, "AK", "w_rif_ak47", "rifle"),
    csPlayer(t, "C4", "w_c4", "c4"),
  ]),
  // Las armas que lleva cada jugador
  ...["w_rif_m4a1", "w_rif_ak47", "w_c4"].map((weapon) => ({
    out: `cs-${weapon.replace("w_rif_", "w-").replace("w_c4", "w-c4")}`,
    game: "Counter-Strike Source",
    mod: "cstrike",
    model: `weapons/${weapon}`,
    texture: 256,
  })),
  // La bomba plantada, quieta
  {
    out: "cs-c4-planted",
    game: "Counter-Strike Source",
    mod: "cstrike",
    model: "weapons/w_c4_planted",
    texture: 256,
  },
];

// Portal y Portal 2: Chell con la pistola de portales, la torreta de Portal y Wheatley. El hueso del arma se llama
// «weapon_bone» (sin el prefijo ValveBiped)
const chellClips = (idle, run, fire) =>
  [`aim=${idle}:1`, `run=${run}@5:8:loop`, `shoot=${fire}+${idle}:6:loop`].join(
    ",",
  );
jobs.portal = [
  {
    out: "portal-chell1",
    game: "Portal",
    mod: "portal",
    model: "player/chell",
    attach: "models/weapons/w_portalgun.mdl",
    attachBone: "weapon_bone",
    anim: chellClips("idle_PORTALGUN", "Run_PORTALGUN", "stand_fire_PORTALGUN"),
  },
  {
    out: "portal-chell2",
    game: "Portal 2",
    mod: "portal2",
    model: "player/chell/player",
    attach: "models/weapons/w_portalgun.mdl",
    attachBone: "weapon_bone",
    anim: chellClips(
      "portalgun_standing_idle",
      "portalgun_run",
      "portalgun_standing_fire",
    ),
  },
  {
    out: "portal-turret1",
    game: "Portal",
    mod: "portal",
    model: "props/turret_01",
    anim: "idle=idle:4:loop,deploy=deploy+idle:6,alert=idlealert+idle:4:loop,fire=fire+idle:3:loop,retract=retract+idle:5",
    texture: 256,
  },
  {
    out: "portal-wheatley",
    game: "Portal 2",
    mod: "portal2",
    model: "npcs/personality_sphere/personality_sphere",
    skin: 1,
    selfillum: "0.35,0.75,1",
    skip: "glass",
    anim: [
      "dormant=sphere_idle_neutral:6:loop",
      "idle=sphere_idle_front:6:loop",
      "nod=sphere_nod_fast:6:loop",
      "nodslow=sphere_nod_slow:6:loop",
      "eyepop=sphere_eye_pop:5",
      "roll=sphere_eye_roll:6",
      "sceptical=sphere_idle_sceptical:6:loop",
    ].join(","),
  },
  {
    out: "portal-w-gun1",
    game: "Portal",
    mod: "portal",
    model: "weapons/w_portalgun",
    texture: 256,
  },
  {
    out: "portal-w-gun2",
    game: "Portal 2",
    mod: "portal2",
    model: "weapons/w_portalgun",
    texture: 256,
  },
];

// Team Fortress Classic (GoldSrc): cada clase lleva su arma de p_*.mdl y las secuencias de ese arma. Los equipos son un
// remapeo de color de la paleta (TEAM). Una clase corre con la secuencia de marcha sobre el torso apuntando (torso+marcha).
const TFC = `${STEAM}/Half-Life/tfc/models`;
// clase: [arma, secuencia que usa ese arma]
const TFC_CLASSES = {
  soldier: ["p_rpg", "rpg"],
  demo: ["p_glauncher", "rpg"],
  hvyweapon: ["p_mini", "AC"],
  sniper: ["p_sniper", "sniper"],
  scout: ["p_shotgun", "shotgun"],
  medic: ["p_snailgun", "mp5"],
  engineer: ["p_spanner", "crowbar"],
};
const tfcClips = (seq, shots = 4) =>
  `aim=ref_aim_${seq}@0.5:1,` +
  `shoot=ref_shoot_${seq}@0.5:${shots}:loop,` +
  `run=ref_aim_${seq}@0.5+run2:8:loop,` +
  "die=die_backwards:10,gut=gutshot:8,spin=die_spin:7";
jobs.tfc = [
  ...[
    ["soldier", "blu"],
    ["demo", "red"],
    ["demo", "blu"],
    ["hvyweapon", "red"],
    ["hvyweapon", "blu"],
    ["sniper", "red"],
    ["scout", "red"],
    ["scout", "blu"],
    ["engineer", "red"],
  ].map(([cls, team]) => ({
    out: `tfc-${cls}-${team}`,
    goldsrc: `${TFC}/player/${cls}/${cls}.mdl`,
    team,
    anim: tfcClips(TFC_CLASSES[cls][1]),
    attach: `Bip01 R Hand|${TFC}/${TFC_CLASSES[cls][0]}.mdl`,
  })),
  ...[
    "p_rpg",
    "p_glauncher",
    "p_mini",
    "p_sniper",
    "p_shotgun",
    "p_spanner",
  ].map((w) => ({
    out: `tfc-w-${w.slice(2)}`,
    goldsrcStatic: `${TFC}/${w}.mdl`,
  })),
  // La torreta centinela de nivel 3: gira buscando, dispara y se queda quieta apagada
  {
    out: "tfc-sentry3-red",
    goldsrc: `${TFC}/sentry3.mdl`,
    team: "red",
    anim: "aim=idle_off:1,spin=spin:4:loop,shoot=fire:6:loop",
  },
];

// Counter-Strike 1.6, Condition Zero y Deleted Scenes (GoldSrc): cada modelo de jugador lleva sus animaciones y el arma de
// p_*.mdl en la mano. Las secuencias dependen del tipo de arma (carbine, rifle, mp5, ak47 o shotgun). La carrera usa el
// torso apuntando (mezcla 0.5 = recto) sobre las piernas de «run». Las armas se hornean una vez, de cstrike, para los tres.
// Deleted Scenes usa los mismos modelos que Counter-Strike 1.6 (salen idénticos de su carpeta czeror)
// [carpeta de datos, prefijo, modelo, arma, secuencias]
const CSG = `${STEAM}/Half-Life`;
const csgClips = (seq, shots) =>
  `aim=ref_aim_${seq}@0.5:1,` +
  `shoot=ref_shoot_${seq}@0.5:${shots}:loop,` +
  `run=ref_aim_${seq}@0.5+run:8:loop,` +
  "die=death1:10,gut=gutshot:8,spin=head:8";
const CS_GOLDSRC = [
  ["cstrike", "cs16", "urban", "m4a1", "carbine", 5],
  ["cstrike", "cs16", "gign", "mp5", "mp5", 5],
  ["cstrike", "cs16", "terror", "ak47", "ak47", 6],
  ["cstrike", "cs16", "leet", "m3", "shotgun", 6],
  ["czero", "cz", "sas", "sg552", "rifle", 6],
  ["czero", "cz", "gsg9", "m4a1", "carbine", 5],
  ["czero", "cz", "guerilla", "ak47", "ak47", 6],
  ["czero", "cz", "arctic", "galil", "rifle", 6],
];
jobs.cs.push(
  ...CS_GOLDSRC.map(([folder, prefix, model, weapon, seq, shots]) => ({
    out: `${prefix}-${model}`,
    goldsrc: `${CSG}/${folder}/models/player/${model}/${model}.mdl`,
    anim: csgClips(seq, shots),
    attach: `Bip01 R Hand|${CSG}/cstrike/models/p_${weapon}.mdl`,
    texture: 384,
  })),
  ...["m4a1", "mp5", "ak47", "m3", "sg552", "galil", "aug"].map((w) => ({
    out: `csg-w-${w}`,
    goldsrcStatic: `${CSG}/cstrike/models/p_${w}.mdl`,
  })),
);

// Counter-Strike: Global Offensive (Source, carpeta «csgo legacy»): agentes y armas en pose de referencia. Sus animaciones
// viven en animset_ct/animset_t (includemodel con otro esqueleto) y el animador aún no las lee, así que no llevan clips
const csgoPlayer = (side, model) => ({
  out: `csgo-${model.replace(/_/g, "-")}`,
  game: "csgo legacy",
  mod: "csgo",
  model: `player/custom_player/legacy/${model}`,
  texture: 384,
  side,
  // En la pose de referencia vienen tumbados: las animaciones (animset_ct y animset_t, incluidas en el modelo) los ponen de pie.
  // Su muerte es una pose final (el juego usa muñecos de trapo), así que cada caída cruza del apuntar a esa pose
  anim: [
    "aim=rifle_aim_idle:1",
    "run=rifle_aim_run+~move@1:8:loop",
    "shoot=rifle_fire+rifle_aim_idle:4:loop",
    "die=rifle_aim_idle>death_pose_head:10",
    "gut=rifle_aim_idle>death_pose_head_crouch:8",
    "spin=rifle_aim_idle>death_pose_head:10",
  ].join(","),
  attach: "models/weapons/w_rif_ak47.mdl",
});
jobs.csgo = [
  ...["ctm_sas", "ctm_gign", "ctm_gsg9", "ctm_fbi"].map((m) =>
    csgoPlayer("ct", m),
  ),
  ...[
    "tm_leet_varianta",
    "tm_phoenix",
    "tm_balkan_variantj",
    "tm_professional",
  ].map((m) => csgoPlayer("t", m)),
  ...[
    "w_rif_ak47",
    "w_rif_m4a1",
    "w_snip_awp",
    "w_pist_deagle",
    "w_pist_glock18",
  ].map((w) => ({
    out: `csgo-${w.replace(/_/g, "-")}`,
    game: "csgo legacy",
    mod: "csgo",
    model: `weapons/${w}`,
    texture: 256,
  })),
];

// Counter-Strike 2 (Source 2): agentes y armas en pose de referencia, con scripts/cs2-vmdl-to-glb.mjs (@gmvjs/source2).
// Los agentes salen de pie y mirando a +z; las armas, con el cañón hacia +x
jobs.cs2 = [
  ...[
    ["ctm_sas", "ctm_sas"],
    ["ctm_fbi", "ctm_fbi"],
    ["tm_leet", "tm_leet_varianta"],
    ["tm_phoenix", "tm_phoenix"],
  ].map(([folder, model]) => ({
    out: `cs2-${model.replace(/_/g, "-")}`,
    cs2: `agents/models/${folder}/${model}.vmdl_c`,
    texture: 512,
    // Clips de fusil (apuntar, correr, disparar) y tres muertes; el arma cuelga del hueso «wpn»
    anim: [
      "aim=idle_rifle.vnmclip_c:1",
      "run=run_n_rifle.vnmclip_c:8:loop",
      "shoot=shoot_rifle.vnmclip+non_additive.vnmclip_c:4:loop",
      "die=animation/anims/world/shared/death_chest_a.vnmclip_c:10",
      "gut=animation/anims/world/shared/death_gut_a.vnmclip_c:8",
      "spin=animation/anims/world/shared/death_rshoulder.vnmclip_c:10",
    ].join(","),
  })),
  ...[
    ["ak47", "rif_ak47"],
    ["m4a4", "rif_m4a4"],
    ["m4a1_silencer", "rif_m4a1_silencer"],
    ["awp", "snip_awp"],
    ["deagle", "pist_deagle"],
    ["glock18", "pist_glock18"],
  ].map(([folder, name]) => ({
    out: `cs2-w-${name.replace(/_/g, "-")}`,
    cs2: `weapons/models/${folder}/weapon_${name}.vmdl_c`,
    texture: 512,
  })),
];

// Team Fortress 2 (Source): los mercenarios con su arma principal. La piel 0 es RED y la 1, BLU. La carrera es la mezcla 7
// de run_PRIMARY (hacia delante, la de zancada más larga); disparar es la capa de ataque sobre la pose de reposo.
// [clase, modelo, arma, equipo]
jobs.tf2 = [
  ...[
    ["soldier", "soldier", "rocketlauncher", 0],
    ["heavy", "heavy", "minigun", 0],
    ["sniper", "sniper", "sniperrifle", 0],
    ["scout", "scout", "scattergun", 1],
    ["demo", "demo", "grenadelauncher", 1],
    ["medic", "medic", "syringegun", 1],
  ].map(([name, model, weapon, skin]) => ({
    out: `tf2-${name}-${skin ? "blu" : "red"}`,
    game: "Team Fortress 2",
    mod: "tf",
    model: `player/${model}`,
    skin,
    attachBone: "weapon_bone",
    attach: `models/weapons/w_models/w_${weapon}.mdl`,
    anim:
      "aim=stand_PRIMARY:1," +
      "shoot=AttackStand_PRIMARY+stand_PRIMARY:5:loop," +
      "run=run_PRIMARY@7:6:loop," +
      "die=primary_death_headshot:8,gut=primary_death_backstab:8",
  })),
  ...[
    "rocketlauncher",
    "minigun",
    "sniperrifle",
    "scattergun",
    "grenadelauncher",
    "syringegun",
  ].map((weapon) => ({
    out: `tf2-w-${weapon}`,
    game: "Team Fortress 2",
    mod: "tf",
    model: `weapons/w_models/w_${weapon}`,
    texture: 256,
  })),
];

// Half-Life 1 (GoldSrc): los soldados de la HECU contra los alienígenas de Xen. Los NPC traen el arma en el propio cuerpo
// (partes: cuerpo, cabeza, arma) y sus secuencias de combate están en los grupos hgrunt01.mdl, etc.
const HL1 = `${STEAM}/Half-Life/valve/models`;
const hecuClips = (shoot) =>
  `aim=combatidle:1,shoot=${shoot}@0.5:4:loop,run=run:8:loop,` +
  "die=diebackwards:10,gut=diegutshot:8,spin=dieforward:8";
jobs.hl = [
  {
    out: "hl-hgrunt-mp5",
    goldsrc: `${HL1}/hgrunt.mdl`,
    bodies: "0,0,0",
    anim: hecuClips("standing_mp5"),
  },
  {
    out: "hl-hgrunt-shotgun",
    goldsrc: `${HL1}/hgrunt.mdl`,
    bodies: "0,2,1",
    anim: hecuClips("standing_shotgun"),
  },
  {
    out: "hl-islave",
    goldsrc: `${HL1}/islave.mdl`,
    anim:
      "aim=idle1:1,shoot=zapattack1:6:loop,run=run1:8:loop," +
      "die=diebackward:10,gut=dieheadshot:8,spin=dieforward:8",
  },
  {
    out: "hl-agrunt",
    goldsrc: `${HL1}/agrunt.mdl`,
    anim:
      "aim=idle1:1,shoot=hornetattack@0.5:4:loop,run=run:8:loop," +
      "die=diebackward:10,gut=diegut:8,spin=dieforward:8",
  },
];

// Half-Life 2 (Source): la Resistencia contra los Combine. Los NPC de HL2 no mueren con animación sino como muñecos: sus
// «deathpose» son poses de un fotograma y el motor las derriba. Las armas se agarran por la mano derecha.
const hl2Actor = (out, model, weapon, aim, shoot, run) => ({
  out,
  game: "Half-Life 2",
  mod: "hl2",
  model,
  attachBone: "ValveBiped.Bip01_R_Hand",
  attach: `models/weapons/w_${weapon}.mdl`,
  anim:
    `aim=${aim}:1,shoot=${shoot}:4:loop,run=${run}:6:loop,` +
    "die=deathpose_back:1,gut=deathpose_front:1",
});
jobs.hl2 = [
  hl2Actor(
    "hl2-soldier",
    "combine_soldier",
    "smg1",
    "CombatIdle1_SMG1",
    "shootSMG1s",
    "RunALL",
  ),
  hl2Actor(
    "hl2-police",
    "police",
    "smg1",
    "smg1angryidle1",
    "shoot_smg1",
    "run_aiming_smg1_all",
  ),
  hl2Actor(
    "hl2-barney",
    "barney",
    "smg1",
    "Idle_Angry_SMG1",
    "shoot_smg1",
    "run_all",
  ),
  hl2Actor(
    "hl2-alyx",
    "alyx",
    "smg1",
    "Idle_Angry_SMG1",
    "shoot_smg1",
    "run_all",
  ),
  hl2Actor(
    "hl2-rebel",
    "humans/group03/male_07",
    "shotgun",
    "Idle_Angry_Shotgun",
    "shoot_shotgun",
    "run_all",
  ),
  ...["smg1", "shotgun"].map((weapon) => ({
    out: `hl2-w-${weapon}`,
    game: "Half-Life 2",
    mod: "hl2",
    model: `weapons/w_${weapon}`,
    texture: 256,
  })),
  // Episodios: Dog (los clips están en dog_animations.mdl), el Hunter y las hormigas león. Ninguno muere con animación:
  // «ragdoll» es la pose de referencia y el motor los derriba. Sin arma: atacan cuerpo a cuerpo o con el cañón del Hunter
  {
    out: "hl2-dog",
    game: "Half-Life 2",
    mod: "episodic",
    model: "dog",
    anim: "aim=idle01:1,shoot=throw:6:loop,run=run_all:6:loop,die=ragdoll:1,gut=ragdoll:1",
  },
  {
    out: "hl2-hunter",
    game: "Half-Life 2",
    mod: "ep2",
    model: "hunter",
    anim: "aim=idle1:1,shoot=shoot_minigun:4:loop,run=charge_loop:6:loop,die=ragdoll:1,gut=ragdoll:1",
  },
  {
    out: "hl2-antlion",
    game: "Half-Life 2",
    mod: "hl2",
    model: "antlion",
    texture: 384,
    anim: "aim=Idle:1,shoot=attack1:6:loop,run=run_all@4:6:loop,die=ragdoll:1,gut=ragdoll:1",
  },
];

// Cada modelo horneado se comprime con meshopt (casi la mitad de peso); NO_MESHOPT=1 lo deja sin comprimir
async function shrink(file) {
  if (process.env.NO_MESHOPT) return;
  writeFileSync(file, await compressGlb(readFileSync(file)));
}

if (!jobs[universe])
  throw new Error(`Universo sin trabajos: ${universe} (${Object.keys(jobs)})`);
const dir = `public/models/scenes/${universe}`;
mkdirSync(dir, { recursive: true });
for (const job of jobs[universe]) {
  if (filter && !job.out.includes(filter)) continue;
  try {
    // Source 2 (Counter-Strike 2) tiene el suyo
    if (job.cs2) {
      const out = execFileSync(
        "node",
        ["scripts/cs2-vmdl-to-glb.mjs", job.cs2, `${dir}/${job.out}.glb`],
        {
          env: {
            ...process.env,
            ...(job.anim && { ANIM: job.anim, ATTACH_BONE: "wpn" }),
            GLB_TEXTURE_MAX: String(job.texture ?? 512),
          },
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      await shrink(`${dir}/${job.out}.glb`);
      console.log(out.trim().split("\n").pop());
      continue;
    }
    // Los modelos de GoldSrc usan sus propios convertidores
    if (job.goldsrc || job.goldsrcStatic) {
      const out = execFileSync(
        "node",
        job.goldsrc
          ? [
              "scripts/goldsrc-anim-to-glb.mjs",
              job.goldsrc,
              `${dir}/${job.out}.glb`,
              job.bodies ?? "",
              String(job.skin ?? 0),
            ]
          : [
              "scripts/mdl-to-glb.mjs",
              job.goldsrcStatic,
              `${dir}/${job.out}.glb`,
              job.sequence ?? "-",
              job.bodies ?? "",
              String(job.skin ?? 0),
            ],
        {
          env: {
            ...process.env,
            ...(job.team && { TEAM: job.team }),
            ...(job.anim && { ANIM: job.anim }),
            ...(job.attach && { ATTACH: job.attach }),
            GLB_TEXTURE_MAX: String(job.texture ?? 512),
          },
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
      await shrink(`${dir}/${job.out}.glb`);
      console.log(out.trim().split("\n").pop());
      continue;
    }
    const out = execFileSync(
      "node",
      [
        "scripts/source-mdl-to-glb.mjs",
        `${STEAM}/${job.game}`,
        job.mod,
        `models/${job.model}.mdl`,
        `${dir}/${job.out}.glb`,
        "",
        String(job.skin ?? 0),
      ],
      {
        env: {
          ...process.env,
          ...(job.anim && { ANIM: job.anim }),
          ...(job.attach && {
            ATTACH: `${job.attachBone ?? "ValveBiped.weapon_bone"}|${job.attach}`,
          }),
          GLB_TEXTURE_MAX: String(job.texture ?? 512),
          ...(job.roll && { ROLL_X: String(job.roll) }),
          ...(job.selfillum && { SELFILLUM_TINT: job.selfillum }),
          ...(job.skip && { SKIP_MATERIAL: job.skip }),
        },
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    await shrink(`${dir}/${job.out}.glb`);
    console.log(out.trim().split("\n").pop());
  } catch (error) {
    console.log(
      `${job.out}: ERROR ${String(error.stderr ?? error.message)
        .trim()
        .split("\n")
        .slice(-2)
        .join(" | ")}`,
    );
  }
}
