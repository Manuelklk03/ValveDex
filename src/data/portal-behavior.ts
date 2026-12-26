import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Equipo y comportamiento de los personajes de Portal. Valve no ha publicado el código de
// Portal, así que aquí solo entra lo que cuenta Wikipedia en inglés (fuente de tipo «wiki»).
// Sin cifras de daño ni de salud, y sin lo que destripa el final.

function wikipedia(page: string, title: string): Source {
  return {
    title: `${title} - Wikipedia`,
    url: `https://en.wikipedia.org/wiki/${page}`,
    kind: "wiki",
  };
}

const portal1 = wikipedia("Portal_(video_game)", "Portal (video game)");
const portal2 = wikipedia("Portal_2", "Portal 2");

type Behavior = { notes: string[]; sources: Source[] };

const behaviors: Record<string, Behavior> = {
  "portal-character-chell": {
    notes: [
      "Su equipo es el Aperture Science Handheld Portal Device, la pistola de portales: crea un par de portales en superficies adecuadas por los que pasan ella y los objetos.",
      "Lleva muelles mecánicos en los talones que amortiguan las caídas. Aun así, la matan las torretas automáticas, los proyectiles de energía, el líquido tóxico, los objetos que caen y los mecanismos de aplastamiento.",
    ],
    sources: [portal1],
  },
  "portal-character-glados": {
    notes: [
      "Supervisa las pruebas de Chell. Según Wikipedia, nada más activarse inundó el centro de neurotoxina letal.",
    ],
    sources: [portal1],
  },
  "portal-enemy-sentry-turret": {
    notes: [
      "En Portal 2, Wikipedia describe las torretas como letales y con conciencia: el jugador debe desactivarlas o evitar su línea de visión.",
      "Desarrollo: según Kim Swift, el combate final pasó por varias versiones, y los láseres inspirados en James Bond que le perseguían se aplicaron en parte a las torretas.",
    ],
    sources: [portal1, portal2],
  },
};

export function withPortalBehavior(entry: Entry): Entry {
  const extra = behaviors[entry.id];
  if (!extra) return entry;
  return {
    ...entry,
    notes: [...(entry.notes ?? []), ...extra.notes],
    sources: [
      ...entry.sources,
      ...extra.sources.filter(
        (n) => !entry.sources.some((s) => s.url === n.url),
      ),
    ],
  };
}

export const portalBehaviorIds = Object.keys(behaviors);
