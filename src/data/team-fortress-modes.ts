import type { EntryImages } from "@/domain/entry";
import { steamSources } from "./steam-sources";
import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";

// Equipos y modos de juego de Team Fortress 2. Fuente: Wikipedia (apartados de modos de juego y trasfondo).
// Team Fortress Classic reutiliza las fichas de los modos y de los equipos que comparte con Team Fortress 2 (apariciones propias) y añade la escolta de un VIP. Fuente de Classic: Wikipedia; la wiki oficial de TF bloquea las descargas automáticas.
const tf2: Source = {
  title: "Team Fortress 2 - Wikipedia",
  url: "https://en.wikipedia.org/wiki/Team_Fortress_2",
  kind: "wiki",
};

// Logotipo de un equipo, sacado de los archivos del juego
function teamLogo(
  file: string,
  alt: string,
  width: number,
  height: number,
): EntryImages {
  return {
    original: {
      src: `/images/teams/${file}.webp`,
      alt,
      width,
      height,
      source: {
        title: "Team Fortress 2 en Steam (archivos del juego)",
        url: "https://store.steampowered.com/app/440/Team_Fortress_2/",
        kind: "official",
      },
      credit: "Logotipo del juego (Team Fortress 2)",
      license: "Material del juego © Valve",
    },
  };
}
const only = [{ gameId: "team-fortress-2" }];

function mode(id: string, slug: string, name: string, summary: string): Entry {
  return {
    id: `tf-mode-${id}`,
    slug: `modo-${slug}`,
    name,
    category: "modes",
    summary,
    appearances: only,
    sources: [tf2],
  };
}

const tf2Modes: Entry[] = [
  mode(
    "attack-defend",
    "ataque-y-defensa",
    "Ataque y defensa",
    "BLU intenta capturar en orden los puntos de control de RED, que defiende. Cuando BLU captura un punto, el avance queda fijado y RED retrocede al siguiente.",
  ),
  mode(
    "capture-the-flag",
    "capturar-la-bandera",
    "Capturar la bandera",
    "Cada equipo guarda un maletín de inteligencia en su base. Gana el primero que robe el del rival y lo lleve a la suya tres veces.",
  ),
  mode(
    "control-points",
    "puntos-de-control",
    "Puntos de control",
    "Ambos equipos pelean por los mismos puntos repartidos por el mapa. Gana quien tenga todos, en variantes de tres o de cinco puntos. La partida está cronometrada; empieza con solo el punto central disponible y, al capturarlo, cada equipo puede atacar los puntos del rival en orden.",
  ),
  mode(
    "king-of-the-hill",
    "rey-de-la-colina",
    "Rey de la colina",
    "Hay un único punto central. Gana el primer equipo que lo mantenga capturado durante 180 segundos acumulados, no necesariamente seguidos. Si el rival lo recupera, el reloj del primero se detiene y empieza o se reanuda el del otro; se puede recapturar tantas veces como haga falta.",
  ),
  mode(
    "payload",
    "carga",
    "Carga",
    "BLU empuja un carro explosivo por una vía hasta la base de RED mientras RED lo frena. Cada punto de control de la vía añade tiempo. Más jugadores de BLU junto al carro lo hacen avanzar más deprisa, y si nadie lo empuja durante un rato retrocede hasta el último punto alcanzado.",
  ),
  mode(
    "payload-race",
    "carrera-de-cargas",
    "Carrera de cargas",
    "Cada equipo tiene su propio carro y su propia vía, y debe impedir que el rival avance con el suyo. Sin límite de tiempo; gana quien lleve primero su carro al final, y la partida se juega a dos puntos.",
  ),
  mode(
    "arena",
    "arena",
    "Arena",
    "Sin reapariciones: cada ronda se gana eliminando al equipo contrario o capturando el punto de control, que se abre pasado un tiempo. Hoy no está disponible en las partidas emparejadas, pero sigue accesible en servidores de la comunidad.",
  ),
  mode(
    "mann-vs-machine",
    "mann-vs-machine",
    "Mann vs. Machine",
    "Modo cooperativo: un equipo de jugadores defiende una base contra oleadas de robots de Gray Mann, y mejora a sus mercenarios con el dinero que sueltan los robots derrotados.",
  ),
  mode(
    "mannpower",
    "mannpower",
    "Mannpower",
    "Variante de Capturar la bandera con un gancho de agarre y potenciadores que se recogen por el mapa. Gana el primer equipo que consiga diez capturas. Está basado en Threewave CTF.",
  ),
  mode(
    "medieval",
    "medieval",
    "Modo medieval",
    "Los jugadores solo pueden usar armas cuerpo a cuerpo y de apoyo, con alguna excepción de proyectiles de temática medieval. No está ligado a un modo concreto, aunque los mapas oficiales usan variantes de Ataque y defensa; además, algunas frases del chat de texto se sustituyen por otras de tono medieval.",
  ),
  mode(
    "pass-time",
    "pass-time",
    "PASS Time",
    "Modo cronometrado inspirado en el rugby, creado por Valve con Bad Robot Interactive y Escalation Studios. Un balón, el JACK, aparece en el centro y hay que llevarlo o lanzarlo a las porterías del rival. Gana quien marque cinco goles o tenga más cuando acabe el tiempo.",
  ),
  mode(
    "player-destruction",
    "destruccion-de-jugadores",
    "Destrucción de jugadores",
    "Modo creado por la comunidad: al morir, un jugador suelta un objeto. Gana el primer equipo que recoja una cantidad fijada y la entregue en un punto de entrega.",
  ),
  mode(
    "special-delivery",
    "entrega-especial",
    "Entrega especial",
    "Parecido a Capturar la bandera, pero con un solo maletín neutral que pueden coger los dos equipos. Gana quien lo lleve a una plataforma de carga, que sube poco a poco hasta lo más alto.",
  ),
  mode(
    "territorial-control",
    "control-territorial",
    "Control territorial",
    "Varios puntos de control repartidos por un solo mapa, de los que solo dos están accesibles a la vez. Al capturar uno termina esa fase y cambian los puntos accesibles. Gana quien los capture todos.",
  ),
];

const tf2Teams: Entry[] = [
  {
    id: "tf-team-red",
    slug: "equipo-red",
    name: "RED",
    category: "teams",
    summary:
      "Reliable Excavation Demolition: la empresa de Redmond Mann y uno de los dos equipos enfrentados en los mapas de Team Fortress 2.",
    appearances: [
      {
        images: teamLogo("tf-red", "Escudo del equipo RED", 388, 435),
        gameId: "team-fortress-2",
        summary:
          "Reliable Excavation Demolition, la empresa de Redmond Mann. Los mercenarios de RED se enfrentan a los de BLU en los mapas de cada modo.",
      },
    ],
    sources: [tf2],
  },
  {
    id: "tf-team-blu",
    slug: "equipo-blu",
    name: "BLU",
    category: "teams",
    summary:
      "Builders' League United: la empresa de Blutarch Mann y el otro equipo enfrentado en los mapas de Team Fortress 2.",
    appearances: [
      {
        images: teamLogo("tf-blu", "Escudo del equipo BLU", 476, 383),
        gameId: "team-fortress-2",
        summary:
          "Builders' League United, la empresa de Blutarch Mann. Los mercenarios de BLU se enfrentan a los de RED en los mapas de cada modo.",
      },
    ],
    sources: [tf2],
  },
  {
    id: "tf-team-gray",
    slug: "equipo-gray",
    name: "Robots",
    category: "teams",
    summary:
      "El ejército de Gray Mann: los robots que los jugadores combaten en el modo cooperativo Mann vs. Machine.",
    appearances: [
      {
        images: teamLogo("tf-robots", "Logotipo de Mann vs. Machine", 508, 157),
        gameId: "team-fortress-2",
        summary:
          "Los robots de Gray Mann, rivales de los jugadores en el modo cooperativo Mann vs. Machine. Los jugadores no pueden elegirlos.",
      },
    ],
    sources: [tf2],
  },
];

const classic: Source = {
  title: "Team Fortress Classic - Wikipedia",
  url: "https://en.wikipedia.org/wiki/Team_Fortress_Classic",
  kind: "wiki",
};

// Fichas compartidas con Team Fortress 2: el resumen general es neutro (la cabecera de la ficha lo usa
// para los dos juegos) y el texto de cada juego va en su aparición
const sharedWithClassic: Record<string, { neutral: string; classic: string }> =
  {
    "tf-mode-capture-the-flag": {
      neutral:
        "Cada equipo guarda su objetivo en su base y gana quien se lleva el del rival hasta la suya.",
      classic:
        "Uno de los escenarios de Classic. En 2Fort, por ejemplo, un grupo del equipo azul ataca la base roja para llevarse la bandera.",
    },
    "tf-mode-territorial-control": {
      neutral: "Los equipos pelean por el control del territorio de un mapa.",
      classic:
        "Uno de los escenarios de Classic, junto a capturar la bandera y la escolta de un VIP.",
    },
    "tf-team-red": {
      neutral: "El equipo rojo de los mapas por equipos.",
      classic:
        "En Classic las partidas suelen tener dos equipos, uno rojo y otro azul, y nueve clases jugables; un servidor admite hasta 32 jugadores.",
    },
    "tf-team-blu": {
      neutral: "El equipo azul de los mapas por equipos.",
      classic:
        "En Classic las partidas suelen tener dos equipos, uno rojo y otro azul, y nueve clases jugables; un servidor admite hasta 32 jugadores.",
    },
  };

// Los modos de Classic no tienen imagen propia en el juego: se muestra el plano cenital de un mapa de cada uno
function classicPlan(map: string, file: string, width: number, height: number) {
  return {
    original: {
      src: `/images/entries/${map}-team-fortress-classic.webp`,
      alt: `Plano cenital de ${file}, un mapa de este modo`,
      width,
      height,
      source: steamSources["team-fortress-classic"],
      credit: `Plano cenital del juego (tfc/overviews/${file}.bmp)`,
      license: "Material del juego © Valve",
    },
  };
}

const classicImages: Record<string, ReturnType<typeof classicPlan>> = {
  "tf-mode-capture-the-flag": classicPlan(
    "tf-mode-capture-the-flag",
    "2fort",
    960,
    420,
  ),
};

function withClassic(entry: Entry): Entry {
  const shared = sharedWithClassic[entry.id];
  if (shared === undefined) return entry;
  return {
    ...entry,
    summary: shared.neutral,
    appearances: [
      // El texto que era general pasa a ser el de Team Fortress 2
      ...entry.appearances.map((appearance) => ({
        ...appearance,
        summary: appearance.summary ?? entry.summary,
      })),
      {
        gameId: "team-fortress-classic",
        summary: shared.classic,
        images: classicImages[entry.id],
      },
    ],
    sources: [...entry.sources, classic],
  };
}
const classicEscort: Entry = {
  id: "tfc-mode-escort",
  slug: "modo-escolta",
  name: "Escolta",
  category: "modes",
  summary:
    "Un equipo escolta y protege a un jugador VIP. Solo en estos modos se puede elegir el Civil, que va armado con un paraguas, sin armadura y con muy poca vida.",
  appearances: [
    {
      gameId: "team-fortress-classic",
      images: classicPlan("tfc-mode-escort", "hunted", 770, 754),
    },
  ],
  sources: [classic],
};

export const teamFortressModes: Entry[] = [
  ...tf2Modes.map(withClassic),
  classicEscort,
];

export const teamFortressTeams: Entry[] = tf2Teams.map(withClassic);
