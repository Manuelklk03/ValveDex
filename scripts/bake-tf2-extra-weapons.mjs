// Armas desbloqueables de Team Fortress 2: ficha, icono de inventario y modelo 3D, todo de los archivos del juego.
// Nombre, clase, ranura y ventajas salen de items_game.txt y de tf_english/tf_spanish. Genera
// src/data/tf2-extra-weapons.ts y añade sus textos en inglés a src/i18n/en/content.json.
// Uso: node scripts/bake-tf2-extra-weapons.mjs "<steamapps/common>"
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { merge, parse } from "./lib/keyvalues.mjs";
import { openMount } from "./lib/vpk.mjs";
import { decodeVtf } from "./lib/vtf.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const common = process.argv[2];
if (!common)
  throw new Error(
    'Uso: node scripts/bake-tf2-extra-weapons.mjs "<steamapps/common>"',
  );
const root = `${common}/Team Fortress 2`;
const vpk = openMount(root, ["tf", "hl2"]);
const disk = (path) => readFileSync(`${root}/tf/${path}`);
const decode = (data) =>
  data.toString(data[0] === 0xff && data[1] === 0xfe ? "utf16le" : "utf8");
const game = parse(decode(disk("scripts/items/items_game.txt"))).items_game;
const lang = (name) =>
  Object.fromEntries(
    Object.entries(
      parse(decode(disk(`resource/tf_${name}.txt`))).lang.Tokens,
    ).map(([key, value]) => [key.toLowerCase(), value]),
  );
const [english, spanish] = [lang("english"), lang("spanish")];
const text = (table, token) => table[token?.replace("#", "").toLowerCase()];
const full = (item) =>
  merge(
    (item.prefab ?? "")
      .split(" ")
      .filter(Boolean)
      .reduce((all, p) => merge(all, full(game.prefabs[p] ?? {})), {}),
    item,
  );
const items = Object.values(game.items).map(full);
const definitions = Object.fromEntries(
  Object.values(game.attributes).map((a) => [a.name.toLowerCase(), a]),
);

const WANTED = [
  "The Force-a-Nature",
  "Bonk! Atomic Punch",
  "Crit-a-Cola",
  "The Boston Basher",
  "Mad Milk",
  "The Black Box",
  "The Liberty Launcher",
  "The Buff Banner",
  "The Cow Mangler 5000",
  "The Escape Plan",
  "The Degreaser",
  "The Phlogistinator",
  "The Axtinguisher",
  "The Detonator",
  "The Loose Cannon",
  "The Scottish Resistance",
  "The Chargin' Targe",
  "The Scotsman's Skullcutter",
  "Tomislav",
  "The Brass Beast",
  "Sandvich",
  "The Killing Gloves of Boxing",
  "Gloves of Running Urgently",
  "The Frontier Justice",
  "The Rescue Ranger",
  "The Pomson 6000",
  "The Jag",
  "The Crusader's Crossbow",
  "The Blutsauger",
  "The Übersaw",
  "The Vaccinator",
  "The Bazaar Bargain",
  "Jarate",
  "The Tribalman's Shiv",
  "The Sydney Sleeper",
  "The Ambassador",
  "The Big Earner",
  "Your Eternal Reward",
  "The Dead Ringer",
  "The Cloak and Dagger",
];

// El giro automático las deja boca abajo
const FLIPPED = [
  "The Ambassador",
  "The Detonator",
  "The Black Box",
  "The Liberty Launcher",
  "The Blutsauger",
  "The Scottish Resistance",
];
// Su modelo suelto no representa el arma (lata de otra bebida, tapón invisible, dos brazos): solo imagen
const NO_MODEL = ["Crit-a-Cola", "Mad Milk", "The Dead Ringer"];

const CLASS_NAMES = {
  scout: "Scout",
  soldier: "Soldier",
  pyro: "Pyro",
  demoman: "Demoman",
  heavy: "Heavy",
  engineer: "Engineer",
  medic: "Medic",
  sniper: "Sniper",
  spy: "Spy",
};
const SLOTS = {
  primary: [1, "Arma principal", "Primary weapon"],
  secondary: [2, "Arma secundaria", "Secondary weapon"],
  melee: [3, "Arma cuerpo a cuerpo", "Melee weapon"],
  pda2: [4, "Reloj", "Watch"],
};

// Las líneas que el juego enseña en la ficha del objeto, con su misma regla para cada tipo de número
function attributes(item, table) {
  const own = Object.entries({
    ...item.static_attrs,
    ...item.attributes,
  }).map(([name, value]) => [
    name.toLowerCase(),
    typeof value === "object" ? value.value : value,
  ]);
  return own.flatMap(([name, value]) => {
    const definition = definitions[name];
    const template = text(table, definition?.description_string);
    if (!template || definition.hidden === "1") return [];
    const n = Number(value);
    const format = definition.description_format;
    const shown =
      format === "value_is_percentage"
        ? Math.round((n - 1) * 100)
        : format === "value_is_inverted_percentage"
          ? Math.round((1 - n) * 100)
          : format === "value_is_additive_percentage"
            ? Math.round(n * 100)
            : Math.round(n * 100) / 100;
    return template
      .replaceAll("%s1", String(shown))
      .split(/\\n|\n/)
      .map((line) => line.trim().replace(/\.$/, ""))
      .filter(Boolean);
  });
}

const slug = (name) =>
  name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/^The /, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const entries = [];
const users = [];
const translations = {};
for (const wanted of WANTED) {
  const item = items.find(
    (i) =>
      i.baseitem !== "1" &&
      i.image_inventory &&
      text(english, i.item_name) &&
      [wanted, wanted.replace(/^The /, "")].includes(
        text(english, i.item_name),
      ),
  );
  if (!item) {
    console.log("sin objeto:", wanted);
    continue;
  }
  const classes = Object.keys(item.used_by_classes ?? {}).filter(
    (c) => CLASS_NAMES[c],
  );
  const slotName =
    typeof item.used_by_classes?.[classes[0]] === "string" &&
    SLOTS[item.used_by_classes[classes[0]]]
      ? item.used_by_classes[classes[0]]
      : item.item_slot;
  const slot = SLOTS[slotName];
  if (!classes.length || !slot) {
    console.log("sin clase o ranura:", wanted, slotName);
    continue;
  }
  const name = wanted.replace(/^The /, "");
  const id = `tf-weapon-${slug(wanted)}`;

  const path = `materials/${item.image_inventory}_large.vtf`;
  const data = vpk.read(path);
  if (!data) {
    console.log("sin icono:", wanted, path);
    continue;
  }
  const { width, height, rgba } = decodeVtf(data);
  const icon = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .trim()
    .webp({ quality: 90 })
    .toBuffer({ resolveWithObject: true });
  writeFileSync(`public/images/entries/${id}-team-fortress-2.webp`, icon.data);

  let model;
  const source =
    item.model_player ?? item.model_world ?? item.extra_wearable ?? "";
  if (NO_MODEL.includes(wanted)) {
    // sin modelo a propósito
  } else if (source && vpk.read(source.toLowerCase())) {
    const file = `public/models/entries/${id}-w.glb`;
    try {
      execFileSync(
        "node",
        ["scripts/source-mdl-to-glb.mjs", root, "tf", source, file],
        { env: { ...process.env, GLB_TEXTURE_MAX: "512" }, stdio: "pipe" },
      );
      execFileSync(
        "node",
        [
          "scripts/orient-glb.mjs",
          file,
          FLIPPED.includes(wanted) ? "box,x180" : "box",
        ],
        {
          stdio: "pipe",
        },
      );
      model = `/models/entries/${id}-w.glb`;
    } catch (error) {
      console.log("sin modelo:", wanted, String(error.stderr).slice(-200));
    }
  } else console.log("sin modelo:", wanted, source);

  const who = classes.map((c) => CLASS_NAMES[c]);
  const describe = (table, head) => {
    const lines = attributes(item, table);
    // Bebidas y similares no tienen ventajas numéricas: su efecto va en la descripción del objeto
    const about = text(table, item.item_description);
    if (about)
      lines.unshift(
        ...about
          .split(/\\n|\n/)
          .map((line) => line.trim().replace(/\.$/, ""))
          .filter(Boolean),
      );
    return lines.length ? `${head} ${lines.join(". ")}.` : head;
  };
  const summary = describe(
    spanish,
    `${slot[1]} desbloqueable: ${who.join(", ")}.`,
  );
  translations[summary] = describe(
    english,
    `Unlockable ${slot[2].toLowerCase()}: ${who.join(", ")}.`,
  );
  const alt = `${name}, imagen de inventario del juego`;
  translations[alt] = `${name}, in-game inventory image`;
  const credit = `Imagen de inventario del juego (tf/${path})`;
  translations[credit] = `In-game inventory image (tf/${path})`;

  entries.push({
    id,
    slug: `arma-${slug(wanted)}`,
    name,
    category: "weapons",
    details: { slot: slot[0] },
    summary,
    appearances: [
      {
        gameId: "team-fortress-2",
        images: {
          original: {
            src: `/images/entries/${id}-team-fortress-2.webp`,
            alt,
            width: icon.info.width,
            height: icon.info.height,
            credit,
            license: "Material del juego © Valve",
          },
          ...(model && { models: { original: model } }),
        },
      },
    ],
  });
  for (const c of classes)
    users.push({ fromId: id, toId: `tf-${c === "demoman" ? "demoman" : c}` });
}

// La fuente es la misma en todas: se escribe una vez en el archivo y no en cada ficha
const rows = JSON.stringify(entries, null, 2)
  .replace(/"source": "__"/g, "")
  .replace(/("license": "Material del juego © Valve")/g, "$1,\n source");
writeFileSync(
  "src/data/tf2-extra-weapons.ts",
  `// Generado por scripts/bake-tf2-extra-weapons.mjs desde los archivos del juego. No editar a mano.
import type { Entry } from "@/domain/entry";
import type { EntryRelation } from "@/domain/entry-relation";
import { steamSources } from "./steam-sources";

const source = steamSources["team-fortress-2"];

export const tf2ExtraWeapons: Entry[] = ${rows.replace(/("slug": "arma-[^"]+",[\s\S]*?"appearances": \[[\s\S]*?\n {4}\])/g, "$1,\n sources: [source]")};

export const tf2ExtraWeaponUsers: EntryRelation[] = ${JSON.stringify(
    users.map((u) => ({ ...u, type: "used-by" })),
    null,
    2,
  )};
`,
);

const contentFile = "src/i18n/en/content.json";
const content = JSON.parse(readFileSync(contentFile, "utf8"));
for (const [key, value] of Object.entries(translations)) content[key] ??= value;
writeFileSync(contentFile, `${JSON.stringify(content, null, 2)}\n`);
console.log(entries.length, "armas");
