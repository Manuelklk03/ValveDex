// Genera src/data/levels/portal-levels.ts leyendo los .bsp de Portal y Portal 2: qué elementos de prueba
// coloca cada mapa y, en Portal, el número de cámara de sus carteles.
// Uso: node scripts/extract-portal-levels.mjs <carpeta de Portal> <carpeta de Portal 2>
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const [portal, portal2] = process.argv.slice(2);
const roots = {
  portal: [`${portal}/portal/maps`],
  // El cooperativo «Art Therapy» viene en la carpeta del DLC
  "portal-2": [`${portal2}/portal2/maps`, `${portal2}/portal2_dlc1/maps`],
};

function entities(file) {
  const data = readFileSync(file);
  if (data.toString("latin1", 0, 4) !== "VBSP")
    throw new Error(`${file}: no es un mapa`);
  const offset = data.readInt32LE(8);
  const text = data.toString("latin1", offset, offset + data.readInt32LE(12));
  return (text.match(/\{[^{}]*\}/g) ?? []).map((block) =>
    Object.fromEntries(
      [...block.matchAll(/"([^"]+)"\s+"([^"]*)"/g)].map((m) => [
        m[1].toLowerCase(),
        m[2],
      ]),
    ),
  );
}

const model = (entity) => (entity.model ?? "").split("/").pop();
const is =
  (...names) =>
  (entity) =>
    names.includes(entity.classname);
const gel = (type) => (e) =>
  ["info_paint_sprayer", "prop_paint_bomb"].includes(e.classname) &&
  e.painttype === type;

// [cómo se nombra, ficha que enlaza, qué entidad lo delata]
const ELEMENTS = [
  [
    "cubos",
    ["weapons", "portal-weapon-weighted-storage-cube"],
    (e) =>
      e.classname === "prop_weighted_cube" ||
      (e.classname.startsWith("prop_physics") && model(e) === "metal_box.mdl"),
  ],
  [
    "botones de suelo",
    null,
    (e) =>
      /^prop_(under_)?floor(_cube|_ball)?_button$/.test(e.classname) ||
      model(e) === "button_top_reference.mdl",
  ],
  ["botones de pulsador", null, is("prop_button", "prop_under_button")],
  [
    "torretas",
    ["enemies", "portal-enemy-sentry-turret"],
    is("npc_portal_turret_floor"),
  ],
  ["torretas de cohetes", null, is("npc_rocket_turret")],
  ["bolas de energía", null, is("point_energy_ball_launcher")],
  [
    "láseres",
    ["weapons", "portal-weapon-thermal-discouragement-beam"],
    is("env_portal_laser"),
  ],
  ["rejillas de emancipación", null, is("trigger_portal_cleanser")],
  [
    "placas de impulso",
    ["weapons", "portal-weapon-aerial-faith-plate"],
    // El disparador solo no basta: muchos mapas lo usan para lanzar al jugador sin placa
    (e) => /^faith_plate(_128)?\.mdl$/.test(model(e)),
  ],
  [
    "puentes de luz",
    ["weapons", "portal-weapon-hard-light-bridge"],
    is("prop_wall_projector"),
  ],
  [
    "embudos de excursión",
    ["weapons", "portal-weapon-excursion-funnel"],
    is("prop_tractor_beam"),
  ],
  ["gel de repulsión", ["weapons", "portal-weapon-repulsion-gel"], gel("0")],
  ["gel de propulsión", ["weapons", "portal-weapon-propulsion-gel"], gel("2")],
  ["gel de conversión", ["weapons", "portal-weapon-conversion-gel"], gel("3")],
  [
    "Frankenturrets",
    ["enemies", "portal-enemy-frankenturret"],
    is("prop_monster_box"),
  ],
];

const list = (names) =>
  names.length === 1
    ? names[0]
    : `${names.slice(0, -1).join(", ")} y ${names.at(-1)}`;

const source = {
  portal: {
    title: "Portal (archivos del juego)",
    url: "https://store.steampowered.com/app/400/Portal/",
    kind: "official",
  },
  "portal-2": {
    title: "Portal 2 (archivos del juego)",
    url: "https://store.steampowered.com/app/620/Portal_2/",
    kind: "official",
  },
};

const chapters = readFileSync("src/data/portal-expansion.ts", "utf8");
const levels = [];
for (const match of chapters.matchAll(
  /id: "(portal(-2)?-map-[^"]+)",[\s\S]*?mapFiles: \[([^\]]*)\]/g,
)) {
  const [, chapterId, second, files] = match;
  const game = second ? "portal-2" : "portal";
  for (const [, mapFile] of files.matchAll(/"([^"]+)"/g)) {
    const file = roots[game]
      .map((root) => `${root}/${mapFile}.bsp`)
      .find((path) => existsSync(path));
    // Si falta un mapa del capítulo, mejor parar que dejar su página vacía sin avisar
    if (!file) throw new Error(`Falta ${mapFile}.bsp`);
    const found = entities(file);
    const elements = ELEMENTS.filter(([, , test]) =>
      found.some((e) => e.classname && test(e)),
    );
    // Solo los carteles de Portal son fiables: en Portal 2 marcan otra cosa. El 09 de la cámara 19 es un adorno
    const chambers =
      game !== "portal"
        ? []
        : mapFile === "testchmb_a_15"
          ? ["19"]
          : [
              ...new Set(
                found.flatMap(
                  (e) => /^signage_num(\d\d)\.mdl$/.exec(model(e))?.[1] ?? [],
                ),
              ),
            ].sort();
    const level = {
      chapterId,
      mapFile,
      ...(chambers.length && {
        name: `${chambers.length > 1 ? "Cámaras" : "Cámara"} ${list(chambers)}${mapFile.endsWith("_advanced") ? " (avanzada)" : ""}`,
      }),
      summary: elements.length
        ? `El archivo del mapa coloca ${list(elements.map(([name]) => name))}.`
        : "El archivo del mapa no coloca ninguno de los elementos de prueba que reconoce ValveDex.",
    };
    for (const [category, key] of [
      ["weapons", "weaponIds"],
      ["enemies", "enemyIds"],
    ]) {
      const ids = elements.flatMap(([, link]) =>
        link?.[0] === category ? [link[1]] : [],
      );
      if (ids.length) level[key] = ids;
    }
    levels.push({ ...level, sources: [source[game]] });
  }
}

writeFileSync(
  "src/data/levels/portal-levels.ts",
  `// Generado por scripts/extract-portal-levels.mjs a partir de los archivos .bsp del juego. No editar a mano.
import type { LevelDetail } from "@/domain/level";

export const portalLevels: LevelDetail[] = ${JSON.stringify(levels, null, 2)};
`,
);
console.log(levels.length, "niveles");
for (const level of levels.filter((l) => l.name))
  console.log(level.mapFile, level.name);
