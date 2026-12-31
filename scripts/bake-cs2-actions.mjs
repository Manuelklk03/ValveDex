// Genera public/models/actions/<unidad>-cs2.glb: el agente de Counter-Strike 2 con su fusil en la mano y los clips
// «idle», «run» y «attack» del juego, y src/data/cs2-actions.ts. © Valve
// Uso: node scripts/bake-cs2-actions.mjs <carpeta game de CS2>
import { readFileSync, writeFileSync } from "node:fs";
import { openSource2, ROTATION } from "./lib/source2.mjs";
import { writeGlb } from "./lib/glb.mjs";

const { files, read, clip } = openSource2(process.argv[2]);

const RIFLE = "animation/anims/world/rifle";
const clipPath = (folder, name) => `${RIFLE}/${folder}/${name}.vnmclip_c`;
const SIDES = {
  t: {
    weapon: "ak47/weapon_rif_ak47",
    clips: [
      ["idle", clipPath("_default_rifle", "idle_rifle")],
      ["run", clipPath("_default_rifle", "run_n_rifle")],
      [
        "attack",
        clipPath("_default_rifle", "shoot_rifle.vnmclip+non_additive"),
      ],
    ],
  },
  ct: {
    weapon: "m4a4/weapon_rif_m4a4",
    clips: [
      ["idle", clipPath("rifle_m4a4", "idle_m4a4.vnmclip+non_additive")],
      ["run", clipPath("_default_rifle", "run_n_rifle")],
      ["attack", clipPath("rifle_m4a4", "shoot_m4a4.vnmclip+non_additive")],
    ],
  },
};

// [fichas que lo usan, archivo, modelo del agente, bando]
const UNITS = [
  [
    ["cs-char-phoenix-connexion", "cs-team-t"],
    "cs-char-phoenix-connexion-cs2",
    "tm_phoenix/tm_phoenix",
    "t",
  ],
  [
    ["cs-char-elite-crew"],
    "cs-char-elite-crew-cs2",
    "tm_leet/tm_leet_varianta",
    "t",
  ],
  [["cs-char-sas"], "cs-char-sas-cs2", "ctm_sas/ctm_sas", "ct"],
  [
    ["cs-char-seal-team-6", "cs-team-ct"],
    "cs-char-seal-team-6-cs2",
    "ctm_st6/ctm_st6_variante",
    "ct",
  ],
];

// Los operadores: la clave de cada uno es el nombre de su modelo. Texturas a 256 px porque son más de cincuenta
const operators = readFileSync(
  "src/data/counter-strike-2-operators.ts",
  "utf8",
).matchAll(/^\s*\[?\s*"((?:ctm|tm)_[a-z0-9_]+)",/gm);
for (const [, key] of operators) {
  const path = files.find(
    (f) => f.endsWith(`/${key}.vmdl_c`) && f.startsWith("agents/models/"),
  );
  if (!path) {
    console.log("sin modelo", key);
    continue;
  }
  const id = `cs2-agent-${key.replaceAll("_", "-")}`;
  UNITS.push([
    [id],
    id,
    path.slice("agents/models/".length, -".vmdl_c".length),
    key.startsWith("ctm_") ? "ct" : "t",
    256,
  ]);
}

const rows = [];
for (const [ids, file, model, side, size = 512] of UNITS) {
  const { weapon, clips } = SIDES[side];
  for (const [, path] of clips)
    if (!files.includes(path)) throw new Error(`Falta ${path}`);
  const agent = await read(`agents/models/${model}.vmdl_c`, size);
  const gun = await read(`weapons/models/${weapon}.vmdl_c`, size);
  // Como en el juego, el hueso raíz del arma se funde con «wpn» de la mano
  const hand = agent.bones.findIndex((bone) => bone.name === "wpn");
  if (hand < 0) throw new Error(`${model}: sin hueso «wpn»`);
  const base = agent.bones.length;
  const bones = [
    ...agent.bones,
    ...gun.bones.map((b) =>
      b.parent < 0
        ? { ...b, parent: hand, pos: [0, 0, 0], quat: [0, 0, 0, 1] }
        : { ...b, parent: b.parent + base },
    ),
  ];
  for (const group of gun.groups)
    group.joints = group.joints.map((j) => j + base);
  const boneIndex = new Map(agent.bones.map((b, i) => [b.name, i]));
  const root = boneIndex.get("root_motion");
  const baked = clips.map(([name, path]) => {
    const out = clip(name, path, bones, boneIndex);
    // Corre sin moverse del sitio: el avance del juego va en «root_motion»
    if (root !== undefined)
      out.pos[root] = out.times.flatMap(() => bones[root].pos);
    return out;
  });
  const result = await writeGlb(
    `public/models/actions/${file}.glb`,
    [...agent.groups, ...gun.groups],
    "ValveDex bake-cs2-actions",
    undefined,
    { rotation: ROTATION, bones, clips: baked, compact: true },
  );
  console.log(file, result.kilobytes, "KB");
  for (const id of ids)
    rows.push([
      id,
      "counter-strike-2",
      false,
      clips.map(([name]) => name),
      file,
    ]);
}

writeFileSync(
  "src/data/cs2-actions.ts",
  `// Generado por scripts/bake-cs2-actions.mjs. No editar a mano.
// El arma va dentro del mismo modelo, así que ninguna fila necesita archivo de arma
export const cs2Actions: [entryId: string, gameId: string, armed: boolean, clips: string[], file: string][] = ${JSON.stringify(rows, null, 2)};
`,
);
