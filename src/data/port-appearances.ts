// Fichas que también salen en juegos que reutilizan el contenido de otro: el port de Dreamcast, Sven Co-op y
// Condition Zero. No tienen ficha propia: se añade la aparición a la ficha original, con su fuente
import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";
import { ownImages } from "./goldsrc-captures";

type Port = {
  gameId: string;
  source: Source;
  has: (entry: Entry) => boolean;
};

const inGame = (entry: Entry, gameId: string) =>
  entry.appearances.some((appearance) => appearance.gameId === gameId);

// Lo que el manual y la lista de criaturas de Sven Co-op nombran y ya tiene ficha
const svenCoop = new Set([
  "crowbar",
  "combat-knife",
  "pipe-wrench",
  "barnacle-grapple",
  "glock-17",
  "colt-python",
  "desert-eagle",
  "mp5",
  "spas-12",
  "crossbow",
  "rpg",
  "tau-cannon",
  "gluon-gun",
  "hivehand",
  "hand-grenade",
  "satchel-charge",
  "tripmine",
  "snark",
  "m40a1",
  "m249",
  "spore-launcher",
  "shock-roach",
  "leech",
  "snark-creature",
  "baby-headcrab",
  "headcrab",
  "zombie",
  "barnacle",
  "houndeye",
  "bullsquid",
  "vortigaunt",
  "alien-grunt",
  "alien-controller",
  "ichthyosaur",
  "gonome",
  "gonarch",
  "gargantua",
  "tentacle",
  "shock-roach-creature",
  "pit-drone",
  "shock-trooper",
  "female-assassin",
  "male-assassin",
  "hecu-marine",
  "sentry-gun",
  "automatic-turret",
  "apache",
  "osprey",
  "black-mesa-scientists",
  "black-mesa-security-guards",
  "otis",
]);

// Campañas que Sven Co-op permite jugar en cooperativo
const campaigns = [
  "half-life",
  "half-life-opposing-force",
  "half-life-blue-shift",
];

const ports: Port[] = [
  {
    gameId: "sven-co-op",
    source: {
      title: "Manual de Sven Co-op",
      url: "https://svencoop.com/manual/features.html",
      kind: "official",
    },
    has: (entry) =>
      svenCoop.has(entry.id) ||
      (entry.category === "maps" &&
        campaigns.some((gameId) => inGame(entry, gameId))),
  },
  {
    gameId: "half-life-dreamcast",
    source: {
      title: "Half-Life en Wikipedia",
      url: "https://en.wikipedia.org/wiki/Half-Life_(video_game)",
      kind: "wiki",
    },
    // El port lleva la campaña de Half-Life y Blue Shift
    has: (entry) =>
      ["maps", "weapons", "characters", "enemies"].includes(entry.category) &&
      (entry.appearances[0].gameId === "half-life" ||
        entry.appearances[0].gameId === "half-life-blue-shift"),
  },
  {
    gameId: "counter-strike-condition-zero",
    source: {
      title: "Counter-Strike: Condition Zero en Wikipedia",
      url: "https://en.wikipedia.org/wiki/Counter-Strike:_Condition_Zero",
      kind: "wiki",
    },
    has: (entry) =>
      entry.category === "weapons" && inGame(entry, "counter-strike"),
  },
];

export function withPortAppearances(entry: Entry): Entry {
  const added = ports.filter(
    (port) => !inGame(entry, port.gameId) && port.has(entry),
  );
  if (added.length === 0) return entry;
  // La imagen es la del juego de origen: el texto alternativo ya dice de qué modelo se trata
  const original = entry.appearances[0].images?.original;
  return {
    ...entry,
    appearances: [
      ...entry.appearances,
      ...added.map(({ gameId }) => ({
        gameId,
        // Con modelo propio en ese juego (armas de Condition Zero) se usa el suyo, no el heredado
        ...((own) => own && { images: own })(
          ownImages(entry, gameId) ?? (original && { original }),
        ),
      })),
    ],
    sources: [
      ...entry.sources,
      ...added
        .map((port) => port.source)
        .filter((source) => !entry.sources.some((s) => s.url === source.url)),
    ],
  };
}
