// Animaciones de las nueve clases de Team Fortress 2 (reposo, correr, atacar y burlas) con su arma principal, en
// public/models/actions. Genera src/data/tf2-actions.ts. Uso: node scripts/bake-tf2-actions.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { openMount } from "./lib/vpk.mjs";
import { createAnimator } from "./lib/mdl-anim.mjs";

const game = `${process.argv[2]}/Team Fortress 2`;
if (!process.argv[2])
  throw new Error(
    'Uso: node scripts/bake-tf2-actions.mjs "<steamapps/common>"',
  );
const vpk = openMount(game, ["tf"]);
const weapon = (name) => `models/weapons/c_models/${name}/${name}.mdl`;
const CLASSES = {
  scout: "models/weapons/c_models/c_scattergun.mdl",
  soldier: weapon("c_rocketlauncher"),
  pyro: weapon("c_flamethrower"),
  demo: weapon("c_grenadelauncher"),
  heavy: weapon("c_minigun"),
  engineer: weapon("c_shotgun"),
  medic: weapon("c_syringegun"),
  sniper: weapon("c_sniperrifle"),
  spy: weapon("c_revolver"),
};
const convert = (mdl, out, skin) =>
  execFileSync(
    "node",
    ["scripts/source-mdl-to-glb.mjs", game, "tf", mdl, out],
    {
      env: { ...process.env, SKIN: skin, GLB_TEXTURE_MAX: "512" },
      stdio: "pipe",
    },
  ).toString();

mkdirSync("public/models/actions", { recursive: true });
const rows = [];
for (const [name, gun] of Object.entries(CLASSES)) {
  const model = `models/player/${name}.mdl`;
  const names = createAnimator(vpk, model, [`${game}/tf`]).names();
  const find = (prefix) =>
    ["PRIMARY", "SECONDARY", "MELEE"]
      .map((slot) =>
        names.find(
          (n) => n.toLowerCase() === `${prefix}_${slot}`.toLowerCase(),
        ),
      )
      .find(Boolean);
  const [stand, run, attack] = ["stand", "run", "attackStand"].map(find);
  const clips = [
    ["idle", stand],
    // La carrera es una mezcla de nueve direcciones: la que más se mueve
    ["run", run && `${run}@auto`],
    // El ataque es una capa que se suma a la pose de reposo
    ["attack", attack && `${stand}^${attack}`],
    // Las burlas completas están en sus capas «layer_»
    ...[1, 2, 3, 4, 5, 6].map((n) => [
      `taunt${n}`,
      names.find((s) => s === `layer_taunt0${n}`),
    ]),
  ].filter(([, sequence]) => sequence);
  try {
    convert(
      model,
      `public/models/actions/tf2-${name}.glb`,
      clips.map((c) => c.join("=")).join(","),
    );
    let armed = false;
    if (vpk.read(gun)) {
      convert(gun, `public/models/actions/tf2-${name}-weapon.glb`, "bind");
      armed = true;
    } else console.log("sin arma", name, gun);
    rows.push([name, armed, clips.map(([clip]) => clip)]);
    console.log(name, clips.map((c) => c[1]).join(" "));
  } catch (error) {
    console.log(
      "falla",
      name,
      String(error.stderr)
        .split("\n")
        .find((l) => l.includes("Error")),
    );
  }
}
writeFileSync(
  "src/data/tf2-actions.ts",
  `// Generado por scripts/bake-tf2-actions.mjs. © Valve
// Clase (nombre del modelo del juego), si tiene arma convertida y las animaciones disponibles
export const tf2Actions: [model: string, armed: boolean, clips: string[]][] = ${JSON.stringify(rows, null, 2)};
`,
);
