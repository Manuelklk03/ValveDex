// Generado por scripts/bake-tf2-cosmetics.mjs. © Valve
export const tf2Paints: [id: string, en: string, es: string, rgb: string][] = [
  ["paint1", "Indubitably Green", "Indudablemente Verde", "rgb(114 158 66)"],
  [
    "paint13",
    "An Extraordinary Abundance of Tinge",
    "Una Extraordinaria Abundancia de Tinte",
    "rgb(230 230 230)",
  ],
  [
    "paint14",
    "A Distinctive Lack of Hue",
    "Distintiva Falta de Tonalidad",
    "rgb(20 20 20)",
  ],
  ["paint11", "Australium Gold", "Dorado Australium", "rgb(231 181 59)"],
  ["paint15", "Pink as Hell", "Endiabladamente Rosa", "rgb(255 105 180)"],
];
// Efectos inusuales que se recrean en el visor
export const tf2Effects: [id: string, en: string, es: string][] = [
  ["flame", "Burning Flames", "Llamas ardientes"],
  ["ray", "Sunbeams", "Rayos de sol"],
  ["heart", "Circling Heart", "Corazón giratorio"],
];
// Efectos inusuales de armas y de burlas, con sus nombres en el juego
export const tf2WeaponEffects: [id: string, en: string, es: string][] = [
  ["hot", "Hot", "Caliente"],
  ["isotope", "Isotope", "Isótopo"],
  ["cool", "Cool", "Frío"],
  ["orb", "Energy Orb", "Orbe de energía"],
];
export const tf2TauntEffects: [id: string, en: string, es: string][] = [
  ["fireworks", "Showstopper", "Sensación"],
  ["disco", "'72", "Del 72"],
  ["fountain", "Fountain of Delight", "Fuente de placer"],
];
// Sombrero, clase, nombre en inglés y en español, y materiales [índice, nombre en RED, admite pintura]
export const tf2Cosmetics: [
  id: string,
  cls: string,
  en: string,
  es: string,
  materials: [number, string, boolean][],
][] = [
  [
    "batter_helmet",
    "Scout",
    "Batter's Helmet",
    "Casco de Bateador",
    [[0, "models/player/items/scout/batter_helmet_red", true]],
  ],
  [
    "bonk_helmet",
    "Scout",
    "Bonk Helm",
    "Casco Bonk",
    [[0, "models/player/items/scout/bonk_helmet", true]],
  ],
  [
    "soldier_hat",
    "Soldier",
    "Soldier's Stash",
    "Avituallamiento de Soldier",
    [[0, "models/player/items/soldier/soldier_hat", true]],
  ],
  [
    "soldier_viking",
    "Soldier",
    "Tyrant's Helm",
    "Yelmo de Tirano",
    [[0, "models/player/items/soldier/soldier_viking", true]],
  ],
  [
    "pyro_hat",
    "Pyro",
    "Pyro's Beanie",
    "Gorra de Hélice de Pyro",
    [[0, "models/player/items/pyro/pyro_hat", true]],
  ],
  [
    "pyro_chicken",
    "Pyro",
    "Respectless Rubber Glove",
    "Guante de Goma Irreverente",
    [[0, "models/player/items/pyro/pyro_chicken", true]],
  ],
  [
    "demo_afro",
    "Demoman",
    "Demoman's Fro",
    "Afro de Demoman",
    [[0, "models/player/items/demo/demo_afro", true]],
  ],
  [
    "demo_scott",
    "Demoman",
    "Glengarry Bonnet",
    "Boina Escocesa",
    [[0, "models/player/items/demo/demo_scott", true]],
  ],
  [
    "football_helmet",
    "Heavy",
    "Football Helmet",
    "Casco de Fútbol Americano",
    [[0, "models/player/items/heavy/football_helmet", true]],
  ],
  [
    "heavy_ushanka",
    "Heavy",
    "Officer's Ushanka",
    "Ushanka de Oficial",
    [[0, "models/player/items/heavy/heavy_ushanka", true]],
  ],
  [
    "engineer_cowboy_hat",
    "Engineer",
    "Texas Ten Gallon",
    "Tejano Ostentoso",
    [[0, "models/player/items/engineer/cowboy_hat", true]],
  ],
  [
    "engineer_train_hat",
    "Engineer",
    "Engineer's Cap",
    "Gorra de Ingeniero",
    [[0, "models/player/items/engineer/train_hat", true]],
  ],
  [
    "medic_helmet",
    "Medic",
    "Prussian Pickelhaube",
    "Pickelhaube Prusiano",
    [[0, "models/player/items/medic/medic_helmet", true]],
  ],
  [
    "medic_tyrolean",
    "Medic",
    "Vintage Tyrolean",
    "Tirolés Clásico",
    [[0, "models/player/items/medic/medic_tyrolean", true]],
  ],
  [
    "tooth_hat",
    "Sniper",
    "Trophy Belt",
    "Cinta de Trofeos",
    [[0, "models/player/items/sniper/tooth_hat", true]],
  ],
  [
    "jarate_headband",
    "Sniper",
    "Master's Yellow Belt",
    "Cinturón Amarillo de Maestro",
    [[0, "models/player/items/sniper/jarate_headband", true]],
  ],
  [
    "spy_hat",
    "Spy",
    "Fancy Fedora",
    "Fedora Elegante",
    [[0, "models/player/items/spy/spy_hat", true]],
  ],
  [
    "derby_hat",
    "Spy",
    "Backbiter's Billycock",
    "Bombín del Bastardo",
    [[0, "models/player/items/spy/derby_hat", true]],
  ],
];
