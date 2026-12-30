// Brazos de primera persona de CS:GO para inspeccionar (public/models/inspect/arms). © Valve
export type ArmsTeam = "t" | "ct";

export const csSleeves: Record<ArmsTeam, [file: string, label: string][]> = {
  t: [
    ["phoenix", "Phoenix"],
    ["balkan", "Balkan"],
    ["anarchist", "Anarquista"],
    ["separatist", "Separatista"],
    ["professional", "Profesional"],
    ["leet", "Leet"],
    ["pirate", "Pirata"],
    ["phoenix-heavy", "Phoenix blindado"],
  ],
  ct: [
    ["sas", "SAS"],
    ["st6", "ST6"],
    ["swat", "SWAT"],
    ["gign", "GIGN"],
    ["fbi", "FBI"],
    ["gsg9", "GSG-9"],
    ["idf", "IDF"],
    ["gendarmerie", "Gendarmería"],
  ],
};

// Counter-Strike 2: las mangas salen del agente de cada facción (public/models/cs2/sleeves)
export const cs2Sleeves: Record<ArmsTeam, [file: string, label: string][]> = {
  t: [
    ["phoenix", "Phoenix"],
    ["balkan", "Balkan"],
    ["professional", "Profesional"],
  ],
  ct: [
    ["sas", "SAS"],
    ["st6", "ST6"],
    ["swat", "SWAT"],
    ["fbi", "FBI"],
    ["gendarmerie", "Gendarmería"],
    ["diver", "Buzos"],
  ],
};

// Los guantes que trae cada bando de serie
export const csDefaultGloves: Record<ArmsTeam, string> = {
  t: "glove-fingerless",
  ct: "glove-hardknuckle",
};

// Modelos de guante que se pueden probar. Los de `csPaintOnlyGloves` no traen textura: solo existen pintados
export const csGloves: [file: string, label: string][] = [
  ["glove-fingerless", "Sin dedos"],
  ["glove-hardknuckle", "Nudillos duros"],
  ["glove-fullfinger", "Dedos completos"],
  ["glove-slick", "De conductor"],
  ["glove-motorcycle", "De motorista"],
  ["glove-handwrap", "Vendas"],
  ["glove-bloodhound", "De sabueso"],
  ["glove-sporty", "Deportivos"],
  ["glove-specialist", "De especialista"],
  ["glove-hydra", "Hydra"],
  ["glove-brokenfang", "Broken Fang"],
];

export const csPaintOnlyGloves = new Set([
  "glove-sporty",
  "glove-specialist",
  "glove-hydra",
  "glove-brokenfang",
]);
