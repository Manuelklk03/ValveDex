import type { Entry } from "@/domain/entry";
import type { Locale } from "@/lib/i18n/translate";
import type { DifficultyValues } from "@/domain/difficulty";

export type EntryFact = {
  label: string;
  value: string;
};

function formatDifficulty(values: DifficultyValues): string {
  // toLocaleString("es") escribe la coma decimal: 2,5 y no 2.5
  return [values.easy, values.medium, values.hard]
    .map((value) => value.toLocaleString("es"))
    .join(" / ");
}

// Las cifras salen con coma decimal; en inglés se muestran con punto. Solo toca valores que son solo números
export function localizeNumbers(value: string, locale: Locale): string {
  return locale === "en" && /^[\d,\s/]+$/.test(value)
    ? value.replace(/(\d),(\d)/g, "$1.$2")
    : value;
}

export type EntryDifficulty = {
  // «Daño» o «Salud»
  label: string;
  values: DifficultyValues;
};

// Cifras por dificultad de una ficha (daño de un arma, salud de un enemigo): la ficha las dibuja como barras
export function getEntryDifficulty(entry: Entry): EntryDifficulty | undefined {
  if (entry.category === "weapons" && entry.details.damage)
    return { label: "Daño", values: entry.details.damage };
  if (entry.category === "enemies" && entry.details.health)
    return { label: "Salud", values: entry.details.health };
  return undefined;
}
export function getEntryFacts(entry: Entry): EntryFact[] {
  switch (entry.category) {
    case "weapons":
      return [
        ...(entry.details.slot === undefined
          ? []
          : [
              {
                label: "Ranura del inventario",
                value: String(entry.details.slot),
              },
            ]),
        ...(entry.details.ammo
          ? [{ label: "Munición", value: entry.details.ammo }]
          : []),
        ...(entry.details.maxAmmo
          ? [
              {
                label: "Munición máxima",
                value: String(entry.details.maxAmmo),
              },
            ]
          : []),
        ...(entry.details.damage
          ? [
              {
                label: "Daño (fácil / normal / difícil)",
                value: formatDifficulty(entry.details.damage),
              },
            ]
          : []),
      ];
    case "maps":
      return [
        entry.details.chapter === undefined
          ? { label: "Modo", value: "Multijugador" }
          : {
              label: "Capítulo",
              value:
                entry.details.chapter === 0
                  ? "Entrenamiento opcional"
                  : String(entry.details.chapter),
            },
        { label: "Archivos de mapa", value: entry.details.mapFiles.join(", ") },
        ...(entry.details.designers
          ? [
              {
                label: "Diseño",
                value: entry.details.designers.join(", "),
              },
            ]
          : []),
      ];

    case "characters":
      return [
        { label: "Afiliación", value: entry.details.affiliation },
        ...(entry.details.voiceActor
          ? [{ label: "Voz", value: entry.details.voiceActor }]
          : []),
        ...(entry.details.designers
          ? [{ label: "Diseño", value: entry.details.designers.join(", ") }]
          : []),
      ];
    case "enemies":
      return [
        { label: "Origen", value: entry.details.origin },
        ...(entry.details.health
          ? [
              {
                label: "Salud (fácil / normal / difícil)",
                value: formatDifficulty(entry.details.health),
              },
            ]
          : []),
      ];

    case "trivia":
    case "easter-eggs":
    case "modes":
    case "teams":
    case "gloves":
    case "cosmetics":
    case "taunts":
      return [];
  }
}

// Datos de una tarjeta de apartado: hasta `max`, sin el paréntesis de la etiqueta («Daño (fácil / normal / difícil)»
// pasa a «Daño»), que en una casilla pequeña solo estorba
export function getTileFacts(entry: Entry, max = 3): EntryFact[] {
  return getEntryFacts(entry)
    .slice(0, max)
    .map((fact) => ({
      label: fact.label.replace(/\s*\(.*\)\s*$/, ""),
      value: fact.value,
    }));
}
