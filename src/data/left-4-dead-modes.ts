import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Modo Campaña de Left 4 Dead y Left 4 Dead 2 (fuente: Wikipedia). El resto de modos (Versus, Supervivencia,
// Scavenge, Realismo y Mutaciones) viven en left-4-dead-expansion.ts, con las fuentes de la wiki de Left 4 Dead.
function wikipedia(page: string, title: string): Source {
  return {
    title: `${title} - Wikipedia`,
    url: `https://en.wikipedia.org/wiki/${page}`,
    kind: "wiki",
  };
}

const l4d = wikipedia("Left_4_Dead", "Left 4 Dead");
const l4d2 = wikipedia("Left_4_Dead_2", "Left 4 Dead 2");

export const left4DeadModes: Entry[] = [
  {
    id: "l4d-mode-campaign",
    slug: "modo-campana",
    name: "Campaña",
    category: "modes",
    summary:
      "El modo principal: hasta cuatro jugadores humanos son los supervivientes y avanzan entre refugios hasta el rescate. Los que no controla una persona los lleva la IA.",
    appearances: [
      {
        gameId: "left-4-dead",
        summary:
          "Hasta cuatro supervivientes humanos avanzan por los capítulos de una campaña, de refugio en refugio, hasta el rescate. Los infectados especiales los controla la IA. Si un superviviente muere, reaparece en un armario o cuarto pequeño y otro debe liberarlo.",
      },
      {
        gameId: "left-4-dead-2",
        summary:
          "Hasta cuatro jugadores humanos luchan contra los infectados para completar los capítulos de una campaña; los supervivientes que no lleva una persona los controla el ordenador.",
      },
    ],
    sources: [l4d, l4d2],
  },
];
