import type { Entry } from "@/domain/entry";
import type { MediaAsset } from "@/domain/media-asset";

// Imágenes propias de los modelos de Team Fortress Classic: cada modelo (carpeta tfc/models del juego, motor
// GoldSrc) se convierte a .glb con scripts/mdl-to-glb.mjs en su pose de referencia y se fotografía con la misma
// cámara y luz que el visor 3D, sobre fondo transparente. Las armas usan el modelo que lleva el jugador (p_).
// Los colores son los de la textura por defecto del modelo, que en el juego se tiñe según el equipo.

type TfcCapture = {
  entryId: string;
  // Ruta del modelo dentro de tfc/models, sin extensión
  model: string;
  subject: string;
  width: number;
  height: number;
  // Con modelo 3D para girarlo en la ficha
  model3d?: boolean;
};

const gameId = "team-fortress-classic";

const captures: TfcCapture[] = [
  // Las fichas de equipo enseñan al Soldier con el color de cada uno
  {
    entryId: "tf-team-red",
    model: "player/soldier/soldier",
    subject: "Soldier",
    width: 366,
    height: 791,
  },
  {
    entryId: "tf-team-blu",
    model: "player/soldier/soldier",
    subject: "Soldier",
    width: 366,
    height: 791,
  },
  {
    entryId: "tfc-class-scout",
    model: "player/scout/scout",
    subject: "Scout",
    width: 370,
    height: 922,
  },
  {
    entryId: "tfc-class-soldier",
    model: "player/soldier/soldier",
    subject: "Soldier",
    width: 366,
    height: 791,
  },
  {
    entryId: "tfc-class-sniper",
    model: "player/sniper/sniper",
    subject: "Sniper",
    width: 411,
    height: 902,
  },
  {
    entryId: "tfc-class-demoman",
    model: "player/demo/demo",
    subject: "Demoman",
    width: 374,
    height: 845,
  },
  {
    entryId: "tfc-class-medic",
    model: "player/medic/medic",
    subject: "Medic",
    width: 341,
    height: 917,
  },
  {
    entryId: "tfc-class-heavy",
    model: "player/hvyweapon/hvyweapon",
    subject: "Heavy Weapons Guy",
    width: 365,
    height: 805,
  },
  {
    entryId: "tfc-class-pyro",
    model: "player/pyro/pyro",
    subject: "Pyro",
    width: 374,
    height: 817,
  },
  {
    entryId: "tfc-class-spy",
    model: "player/spy/spy",
    subject: "Spy",
    width: 335,
    height: 928,
  },
  {
    entryId: "tfc-class-engineer",
    model: "player/engineer/engineer",
    subject: "Engineer",
    width: 435,
    height: 930,
  },
  {
    entryId: "tfc-class-civilian",
    model: "player/civilian/civilian",
    subject: "Civilian",
    width: 462,
    height: 963,
  },
  {
    entryId: "tfc-building-sentry-gun",
    model: "sentry3",
    subject: "Sentry Gun de nivel 3",
    width: 640,
    height: 605,
  },
  {
    entryId: "tfc-building-dispenser",
    model: "dispenser",
    subject: "Dispenser",
    width: 427,
    height: 863,
  },
  {
    entryId: "tfc-building-teleporter",
    model: "teleporter",
    subject: "Teleporter",
    width: 674,
    height: 272,
  },
  {
    entryId: "tfc-weapon-rocket-launcher",
    model: "p_rpg",
    subject: "Lanzacohetes",
    width: 552,
    height: 137,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-assault-cannon",
    model: "p_mini",
    subject: "Cañón de asalto",
    width: 539,
    height: 180,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-sniper-rifle",
    model: "p_sniper",
    subject: "Rifle de francotirador",
    width: 606,
    height: 144,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-flamethrower",
    model: "p_egon",
    subject: "Lanzallamas",
    width: 493,
    height: 327,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-grenade-launcher",
    model: "p_glauncher",
    subject: "Lanzagranadas",
    width: 609,
    height: 241,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-super-nailgun",
    model: "p_snailgun",
    subject: "Super Nailgun",
    width: 590,
    height: 238,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-knife",
    model: "p_knife",
    subject: "Cuchillo",
    width: 584,
    height: 150,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-wrench",
    model: "p_spanner",
    subject: "Llave inglesa",
    width: 517,
    height: 175,
    model3d: true,
  },
  {
    entryId: "tfc-weapon-tranq-gun",
    model: "p_spygun",
    subject: "Pistola tranquilizante",
    width: 708,
    height: 276,
  },
  {
    entryId: "tfc-weapon-shotgun",
    model: "p_smallshotgun",
    subject: "Escopeta (Classic)",
    width: 730,
    height: 233,
  },
  {
    entryId: "tfc-weapon-super-shotgun",
    model: "p_shotgun",
    subject: "Superescopeta",
    width: 758,
    height: 232,
  },
  {
    entryId: "tfc-weapon-nailgun",
    model: "p_nailgun",
    subject: "Clavadora",
    width: 727,
    height: 276,
  },
  {
    entryId: "tfc-weapon-crowbar",
    model: "p_crowbar",
    subject: "Palanca (Classic)",
    width: 468,
    height: 666,
  },
  {
    entryId: "tfc-weapon-medikit",
    model: "p_medkit",
    subject: "Botiquín del Medic",
    width: 546,
    height: 446,
  },
  {
    entryId: "tfc-weapon-umbrella",
    model: "p_umbrella",
    subject: "Paraguas del Civil",
    width: 767,
    height: 86,
  },
  {
    entryId: "tfc-weapon-hand-grenade",
    model: "p_grenade",
    subject: "Granada de mano (Classic)",
    width: 607,
    height: 432,
  },
  {
    entryId: "tfc-weapon-caltrops",
    model: "caltrop",
    subject: "Abrojos",
    width: 515,
    height: 480,
  },
  {
    entryId: "tfc-weapon-nail-grenade",
    model: "ngrenade",
    subject: "Granada de clavos",
    width: 540,
    height: 279,
  },
  {
    entryId: "tfc-weapon-mirv-grenade",
    model: "mirv_grenade",
    subject: "Granada MIRV",
    width: 551,
    height: 297,
  },
  {
    entryId: "tfc-weapon-napalm-grenade",
    model: "napalm",
    subject: "Granada de napalm",
    width: 474,
    height: 483,
  },
  {
    entryId: "tfc-weapon-gas-grenade",
    model: "spy_grenade",
    subject: "Granada de gas alucinógeno",
    width: 611,
    height: 378,
  },
  {
    entryId: "tfc-weapon-emp-grenade",
    model: "emp_grenade",
    subject: "Granada EMP",
    width: 561,
    height: 226,
  },
  {
    entryId: "tfc-weapon-concussion-grenade",
    model: "conc_grenade",
    subject: "Granada de conmoción",
    width: 800,
    height: 597,
  },
  {
    entryId: "tfc-weapon-railgun",
    model: "v_tfc_railgun",
    subject: "Railgun",
    width: 800,
    height: 265,
  },
  {
    entryId: "tfc-weapon-pipebomb-launcher",
    model: "p_glauncher",
    subject: "Lanzabombas de tubo",
    width: 609,
    height: 241,
  },
];

// Las clases tienen además su versión azul, teñida con el conversor (TEAM=#3062d7); la original es la roja
const bluSizes: Record<string, { width: number; height: number }> = {
  "tfc-class-scout": { width: 370, height: 922 },
  "tfc-class-soldier": { width: 366, height: 791 },
  "tfc-class-sniper": { width: 411, height: 902 },
  "tfc-class-demoman": { width: 374, height: 845 },
  "tfc-class-medic": { width: 341, height: 917 },
  "tfc-class-heavy": { width: 365, height: 805 },
  "tfc-class-pyro": { width: 374, height: 817 },
  "tfc-class-spy": { width: 335, height: 928 },
  "tfc-class-engineer": { width: 435, height: 930 },
};

function toTeamImages(capture: TfcCapture) {
  const images = toImages(capture);
  const size = bluSizes[capture.entryId];
  if (!size) return images;

  return {
    ...images,
    teams: {
      blu: {
        ...images.original,
        src: images.original.src.replace(
          `${capture.entryId}-`,
          `${capture.entryId}-blu-`,
        ),
        alt: `${capture.subject} del equipo azul, modelo de Team Fortress Classic`,
        ...size,
      },
    },
  };
}

function toImages(capture: TfcCapture) {
  const { entryId, model, subject, width, height, model3d } = capture;
  const base = `/images/entries/${entryId}-${gameId}`;
  const original: MediaAsset = {
    src: `${base}.webp`,
    alt: `${subject}, modelo de Team Fortress Classic`,
    width,
    height,
    source: {
      title: "Team Fortress Classic en Steam (archivos del juego)",
      url: "https://store.steampowered.com/app/20/Team_Fortress_Classic/",
      kind: "official",
    },
    credit: `Render propio del modelo tfc/models/${model}.mdl${model3d ? " · también como modelo 3D (.glb) convertido del mismo archivo" : ""}`,
    license: "Material del juego © Valve",
  };
  return {
    original,
    ...(model3d && {
      models: { original: `/models/entries/${entryId}-${gameId}.glb` },
    }),
  };
}

// Render de una construcción (no son fichas, pero comparten captura): lo usa la lista de construcciones del Engineer
export function getTfcRender(entryId: string): MediaAsset | undefined {
  const capture = captures.find((c) => c.entryId === entryId);
  return capture ? toImages(capture).original : undefined;
}

// Pone el render propio en la aparición de Team Fortress Classic de la ficha que corresponde
export function withTfcCaptures(entry: Entry): Entry {
  const capture = captures.find((c) => c.entryId === entry.id);
  if (!capture) return entry;
  return {
    ...entry,
    appearances: entry.appearances.map((appearance) =>
      appearance.gameId === gameId
        ? { ...appearance, images: toTeamImages(capture) }
        : appearance,
    ),
  };
}
