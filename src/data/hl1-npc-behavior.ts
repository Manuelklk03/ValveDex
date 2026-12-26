import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Armas y comportamiento de los NPC de Half-Life, leídos del código publicado por Valve
// (Half-Life SDK). Solo lo que el código respalda y no dice ya la ficha.

function sdk(file: string): Source {
  return {
    title: `${file} - Half-Life SDK (Valve)`,
    url: `https://github.com/ValveSoftware/halflife/blob/master/dlls/${file}`,
    kind: "official",
  };
}

type NpcBehavior = { notes: string[]; files: string[] };

const behaviors: Record<string, NpcBehavior> = {
  "hecu-marine": {
    notes: [
      "Armas en el código: subfusil MP5 y granadas de mano por defecto, con variantes que llevan lanzagranadas o escopeta. Al reventar su cuerpo, suelta el MP5 o la escopeta.",
      "Comprueba cada cierto tiempo si puede lanzar una granada.",
    ],
    files: ["hgrunt.cpp"],
  },
  "female-assassin": {
    notes: [
      "Dispara una pistola de 9 mm y lanza granadas de mano temporizadas.",
      "Solo se vuelve casi invisible en dificultad difícil, cuando está quieta y con un enemigo; al andar o correr se la ve entera.",
    ],
    files: ["hassassin.cpp"],
  },
  "alien-grunt": {
    notes: [
      "Dispara avispones desde su Hivehand a media distancia, solo si no hay un aliado en la línea de tiro, y golpea cuerpo a cuerpo cuando tiene al enemigo encima.",
    ],
    files: ["agrunt.cpp"],
  },
  vortigaunt: {
    notes: [
      "Ataca con zarpazos; en dificultad difícil, su descarga eléctrica carga más deprisa.",
      "El código incluye una rutina para resucitar con la descarga a un compañero caído, pero está desactivada: en el juego no ocurre.",
    ],
    files: ["islave.cpp"],
  },
  houndeye: {
    notes: [
      "Su onda sónica alcanza 384 unidades a su alrededor. Se agrupa en manadas de hasta cuatro y cada compañero aumenta el daño de la onda.",
    ],
    files: ["houndeye.cpp"],
  },
  bullsquid: {
    notes: [
      "Escupe, muerde y da coletazos. Caza headcrabs, pero si le han herido en los últimos cinco segundos los ignora.",
    ],
    files: ["bullsquid.cpp"],
  },
  zombie: {
    notes: [
      "Las balas solo le hacen el 30 % del daño, aunque el impacto lo empuja hacia atrás.",
    ],
    files: ["zombie.cpp"],
  },
  "alien-controller": {
    notes: [
      "Lanza desde la cabeza una bola de energía que va hacia su objetivo.",
    ],
    files: ["controller.cpp"],
  },
  gargantua: {
    notes: [
      "De cerca da un manotazo y, a media distancia, usa un lanzallamas con un alcance de 330 unidades.",
    ],
    files: ["gargantua.cpp"],
  },
  barnacle: {
    notes: [
      "Cinco segundos después de subir a su presa hasta la boca, la mata.",
    ],
    files: ["barnacle.cpp"],
  },
  apache: {
    notes: [
      "Lleva tandas de diez cohetes y una ametralladora; en dificultad fácil no usa las dos cosas a la vez.",
    ],
    files: ["apache.cpp"],
  },
  "automatic-turret": {
    notes: [
      "Si pierde a su objetivo, sigue desplegada buscando y se vuelve a esconder pasados 15 segundos, salvo que el mapa marque otro tiempo.",
    ],
    files: ["turret.cpp"],
  },
  "black-mesa-security-guards": {
    notes: [
      "Van armados con una pistola. Si el jugador les hace daño sin que tengan un enemigo, pueden sospechar de él o enfadarse según las circunstancias; al enfadarse, dejan de seguirle.",
    ],
    files: ["barney.cpp"],
  },
  "black-mesa-scientists": {
    notes: ["Si el jugador les hace daño, dejan de seguirle."],
    files: ["scientist.cpp"],
  },
};

export function withHl1NpcBehavior(entry: Entry): Entry {
  const extra = behaviors[entry.id];
  if (!extra) return entry;
  return {
    ...entry,
    notes: [...(entry.notes ?? []), ...extra.notes],
    sources: [...entry.sources, ...extra.files.map(sdk)],
  };
}

export const hl1NpcBehaviorIds = Object.keys(behaviors);
