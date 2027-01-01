// Guantes y mangas de primera persona de Counter-Strike 2 (Source 2), para el inventario de guantes. Genera:
//   public/models/cs2/gloves/<guante>.glb   cada modelo de guante, con la mano que asoma
//   public/models/cs2/sleeves/<facción>.glb las mangas del agente de cada facción
//   public/models/cs2/gloves-only.glb       el esqueleto con la animación de inspeccionar solo los guantes
// Todos siguen por nombre los huesos del arma de scripts/bake-cs2-inspect.mjs. © Valve
// Uso: node scripts/bake-cs2-gloves.mjs "<carpeta game de CS2>"
import { mkdirSync } from "node:fs";
import { writeGlb } from "./lib/glb.mjs";
import { openSource2, ROTATION } from "./lib/source2.mjs";

const [game] = process.argv.slice(2);
if (!game)
  throw new Error(
    'Uso: node scripts/bake-cs2-gloves.mjs "<carpeta game de CS2>"',
  );
const { files, read, clip } = openSource2(game);

const GLOVES = [
  "bloodhound",
  "brokenfang",
  "fingerless",
  "fullfinger",
  "handwrap",
  "hardknuckle",
  "hydra",
  "motorcycle",
  "slick",
  "specialist",
  "sporty",
];

// Facción → agente del que salen sus mangas y grupo de mallas «primera persona sin guantes» (8 o 32 según el agente)
const SLEEVES = {
  balkan: ["tm_balkan/tm_balkan_variantf", 8],
  professional: ["tm_professional/tm_professional_vari", 8],
  sas: ["ctm_sas/ctm_sas", 32],
  st6: ["ctm_st6/ctm_st6_variante", 8],
  swat: ["ctm_swat/ctm_swat_variante", 32],
  fbi: ["ctm_fbi/ctm_fbi", 8],
  gendarmerie: ["ctm_gendarmerie/ctm_gendarmerie_varianta", 8],
  diver: ["ctm_diver/ctm_diver_varianta", 8],
};

async function save(path, groups, bones, clips = []) {
  const out = await writeGlb(
    path,
    groups,
    "ValveDex bake-cs2-gloves",
    undefined,
    { rotation: ROTATION, bones, clips },
  );
  console.log(path, out.kilobytes, "KB", groups.map((g) => g.name).join());
}

mkdirSync("public/models/cs2/gloves", { recursive: true });
mkdirSync("public/models/cs2/sleeves", { recursive: true });

for (const glove of GLOVES) {
  const model = await read(
    `agents/models/shared/arms/glove_${glove}/glove_${glove}.vmdl_c`,
    512,
  );
  await save(
    `public/models/cs2/gloves/glove-${glove}.glb`,
    // Con la mano desnuda que trae cada modelo: es la que asoma en los guantes sin dedos
    model.groups,
    model.bones,
  );
}

for (const [faction, [agent, mask]] of Object.entries(SLEEVES)) {
  const model = await read(`agents/models/${agent}.vmdl_c`, 512, mask);
  await save(
    `public/models/cs2/sleeves/${faction}.glb`,
    model.groups,
    model.bones,
  );
}

// Phoenix va con los brazos al aire y su agente no trae brazo propio: es el brazo desnudo del modelo de armas
const bare = await read("weapons/models/shared/arms/weapon_arms.vmdl_c", 512);
await save(
  "public/models/cs2/sleeves/phoenix.glb",
  bare.groups.filter((g) => g.name.startsWith("bare_arm")),
  bare.bones,
);

// La inspección de guantes del juego, sin arma: el modelo que manda solo aporta huesos (un triángulo sin superficie)
const arms = await read("weapons/models/shared/arms/weapon_arms.vmdl_c", 64);
const boneIndex = new Map(arms.bones.map((b, i) => [b.name, i]));
const anim = (name) =>
  files.find((f) =>
    f.endsWith(`viewmodel/arms/inspects/pedestal_gloves_${name}.vnmclip_c`),
  );
const empty = {
  name: "none",
  pos: [0, 0, 0, 0, 0, 0, 0, 0, 0],
  nrm: [0, 0, 1, 0, 0, 1, 0, 0, 1],
  uv: [0, 0, 0, 0, 0, 0],
  idx: [0, 1, 2],
  joints: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  weights: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
};
await save("public/models/cs2/gloves-only.glb", [empty], arms.bones, [
  clip("inspect", anim("anim"), arms.bones, boneIndex),
  clip("idle", anim("loop"), arms.bones, boneIndex),
]);
