import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Operadores (agentes) de Counter-Strike 2. Nombre, facción y bando salen de los archivos del juego
// (`items_game.txt` y `csgo_english.txt`); el juego no trae historia de cada agente, así que las fichas
// no cuentan más de lo que dicen esos archivos. Faltan los agentes sin nombre localizado (unos diez).
const source: Source = {
  title:
    "Counter-Strike 2 (archivos del juego: items_game.txt y csgo_english.txt)",
  url: "https://store.steampowered.com/app/730/CounterStrike_2/",
  kind: "official",
};

// [clave del juego, nombre, facción]: la clave empieza por ctm_ (antiterrorista) o tm_ (terrorista)
const agents: [key: string, name: string, faction: string][] = [
  [
    "ctm_diver_varianta",
    "Cmdr. Davida \u0027Goggles\u0027 Fernandez",
    "SEAL Frogman",
  ],
  [
    "ctm_diver_variantb",
    "Cmdr. Frank \u0027Wet Sox\u0027 Baroud",
    "SEAL Frogman",
  ],
  ["ctm_diver_variantc", "Lieutenant Rex Krikey", "SEAL Frogman"],
  ["ctm_fbi_variantb", "Special Agent Ava", "FBI"],
  ["ctm_fbi_variantf", "Operator", "FBI SWAT"],
  ["ctm_fbi_variantg", "Markus Delrow", "FBI HRT"],
  ["ctm_fbi_varianth", "Michael Syfers", "FBI Sniper"],
  [
    "ctm_gendarmerie_varianta",
    "Sous-Lieutenant Medic",
    "Gendarmerie Nationale",
  ],
  ["ctm_gendarmerie_variantb", "Chem-Haz Capitaine", "Gendarmerie Nationale"],
  [
    "ctm_gendarmerie_variantc",
    "Chef d\u0027Escadron Rouchard",
    "Gendarmerie Nationale",
  ],
  ["ctm_gendarmerie_variantd", "Aspirant", "Gendarmerie Nationale"],
  [
    "ctm_gendarmerie_variante",
    "Officer Jacques Beltram",
    "Gendarmerie Nationale",
  ],
  ["ctm_sas_variantf", "B Squadron Officer", "SAS"],
  ["ctm_sas_variantg", "D Squadron Officer", "NZSAS"],
  ["ctm_st6_variante", "Seal Team 6 Soldier", "NSWC SEAL"],
  ["ctm_st6_variantg", "Buckshot", "NSWC SEAL"],
  ["ctm_st6_variantm", "\u0027Two Times\u0027 McCoy", "USAF TACP"],
  ["ctm_swat_variante", "Cmdr. Mae \u0027Dead Cold\u0027 Jamison", "SWAT"],
  ["ctm_swat_variantf", "1st Lieutenant Farlow", "SWAT"],
  ["ctm_swat_variantg", "John \u0027Van Healen\u0027 Kask", "SWAT"],
  ["ctm_swat_varianth", "Bio-Haz Specialist", "SWAT"],
  ["ctm_swat_varianti", "Sergeant Bombson", "SWAT"],
  ["ctm_swat_variantj", "Chem-Haz Specialist", "SWAT"],
  ["ctm_swat_variantk", "Lieutenant \u0027Tree Hugger\u0027 Farlow", "SWAT"],
  ["tm_balkan_variantf", "Dragomir (Sabre)", "Sabre"],
  ["tm_balkan_variantg", "Rezan The Ready", "Sabre"],
  ["tm_balkan_varianth", "\u0027The Doctor\u0027 Romanov", "Sabre"],
  ["tm_balkan_varianti", "Maximus", "Sabre"],
  ["tm_balkan_variantj", "Blackwolf", "Sabre"],
  ["tm_balkan_variantk", "Rezan the Redshirt", "Sabre"],
  ["tm_balkan_variantl", "Dragomir (Sabre Footsoldier)", "Sabre Footsoldier"],
  ["tm_jungle_raider_varianta", "Elite Trapper Solman", "Guerrilla Warfare"],
  [
    "tm_jungle_raider_variantb",
    "Crasswater The Forgotten",
    "Guerrilla Warfare",
  ],
  [
    "tm_jungle_raider_variantb2",
    "\u0027Medium Rare\u0027 Crasswater",
    "Guerrilla Warfare",
  ],
  ["tm_jungle_raider_variantc", "Arno The Overgrown", "Guerrilla Warfare"],
  ["tm_jungle_raider_variantd", "Col. Mangos Dabisi", "Guerrilla Warfare"],
  [
    "tm_jungle_raider_variante",
    "Vypa Sista of the Revolution",
    "Guerrilla Warfare",
  ],
  ["tm_jungle_raider_variantf", "Trapper Aggressor", "Guerrilla Warfare"],
  ["tm_jungle_raider_variantf2", "Trapper", "Guerrilla Warfare"],
  ["tm_leet_variantf", "The Elite Mr. Muhlik", "Elite Crew"],
  ["tm_leet_varianth", "Osiris", "Elite Crew"],
  ["tm_leet_varianti", "Prof. Shahmat", "Elite Crew"],
  ["tm_phoenix_variantf", "Enforcer", "Phoenix"],
  ["tm_phoenix_variantg", "Slingshot", "Phoenix"],
  ["tm_phoenix_varianth", "Soldier", "Phoenix"],
  ["tm_phoenix_varianti", "Street Soldier", "Phoenix"],
  ["tm_professional_varf", "Sir Bloody Miami Darryl", "The Professionals"],
  ["tm_professional_varf1", "Sir Bloody Silent Darryl", "The Professionals"],
  ["tm_professional_varf2", "Sir Bloody Skullhead Darryl", "The Professionals"],
  ["tm_professional_varf3", "Sir Bloody Darryl Royale", "The Professionals"],
  ["tm_professional_varf4", "Sir Bloody Loudmouth Darryl", "The Professionals"],
  ["tm_professional_varf5", "Bloody Darryl The Strapped", "The Professionals"],
  ["tm_professional_varg", "Safecracker Voltzmann", "The Professionals"],
  ["tm_professional_varh", "Little Kev", "The Professionals"],
  ["tm_professional_vari", "Number K", "The Professionals"],
  ["tm_professional_varj", "Getaway Sally", "The Professionals"],
];

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const sideOf = (key: string): "ct" | "t" =>
  key.startsWith("ctm_") ? "ct" : "t";
const sideName = { ct: "Antiterroristas", t: "Terroristas" } as const;

export const counterStrike2Operators: Entry[] = agents.map(
  ([key, name, faction]): Entry => ({
    id: `cs2-agent-${key.replaceAll("_", "-")}`,
    slug: `operador-${slugify(name)}`,
    name,
    category: "characters",
    details: { affiliation: `${faction} (${sideName[sideOf(key)]})` },
    summary: `Agente de la facción ${faction} del bando de los ${sideName[sideOf(key)]} en Counter-Strike 2. Nombre y facción salen de los archivos del juego.`,
    appearances: [{ gameId: "counter-strike-2" }],
    sources: [source],
  }),
);

// Bando en el que se ve cada operador
export const counterStrike2OperatorTeams: Record<string, string[]> =
  Object.fromEntries(
    agents.map(([key]) => [
      `cs2-agent-${key.replaceAll("_", "-")}`,
      [sideOf(key)],
    ]),
  );
