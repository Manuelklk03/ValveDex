import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Comportamiento de los infectados según Wikipedia (Valve no ha publicado el código
// de Left 4 Dead). Solo lo que no dice ya el resumen de cada ficha.

function wikipedia(page: string): Source {
  return {
    title: `${page.replaceAll("_", " ")} - Wikipedia (inglés)`,
    url: `https://en.wikipedia.org/wiki/${page}`,
    kind: "wiki",
  };
}

type Behavior = { notes: string[]; pages: string[] };

const behaviors: Record<string, Behavior> = {
  "l4d-common-infected": {
    notes: [
      "Les atraen los sonidos agudos, como la alarma de un coche o el pitido de una bomba de tubo, y acuden a ellos sin hacer caso de otros más graves y fuertes, como los disparos.",
    ],
    pages: ["Left_4_Dead"],
  },
  "l4d-hunter": {
    notes: [
      "Una vez encima, no suelta a su víctima hasta que un compañero lo aparta de un empujón o lo mata, o hasta que la víctima muere.",
    ],
    pages: ["Left_4_Dead", "Left_4_Dead_2"],
  },
  "l4d-smoker": {
    notes: [
      "La lengua suelta a la víctima si un compañero la empuja, dispara a la lengua o dispara al Smoker.",
    ],
    pages: ["Left_4_Dead"],
  },
  "l4d-boomer": {
    notes: [
      "En el desarrollo hubo otro infectado especial, el Screamer, que no atacaba y atraía a la horda con un grito. Se retiró y su capacidad pasó al vómito del Boomer.",
    ],
    pages: ["Left_4_Dead"],
  },
  "l4d-tank": {
    notes: [
      "Aparece pocas veces, sobre todo en los momentos de asedio y en los finales de campaña, y hace falta todo el grupo para matarlo.",
    ],
    pages: ["Left_4_Dead"],
  },
  "l4d-witch": {
    notes: [
      "Es el único infectado especial de Left 4 Dead que los jugadores no pueden controlar en Versus.",
      "Left 4 Dead 2 añade una variante que deambula por zonas abiertas y, en el modo Realismo, mata a quien antes solo habría incapacitado (salvo en Fácil).",
    ],
    pages: ["Left_4_Dead", "Left_4_Dead_2"],
  },
  "l4d-charger": {
    notes: [
      "Mientras golpea contra el suelo a su víctima, esta no puede hacer nada: un compañero tiene que matar al Charger o aturdirlo con munición de fragmentación.",
    ],
    pages: ["Left_4_Dead_2"],
  },
};

export function withLeft4DeadBehavior(entry: Entry): Entry {
  const extra = behaviors[entry.id];
  if (!extra) return entry;
  const sources = extra.pages
    .map(wikipedia)
    .filter((source) => !entry.sources.some((s) => s.url === source.url));
  return {
    ...entry,
    notes: [...(entry.notes ?? []), ...extra.notes],
    sources: [...entry.sources, ...sources],
  };
}

export const left4DeadBehaviorIds = Object.keys(behaviors);
