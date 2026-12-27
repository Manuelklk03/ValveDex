import type { Entry } from "@/domain/entry";
import type { Source } from "@/domain/source";
import { steamSources } from "./steam-sources";

// Mapas multijugador que traen los juegos instalados: sin capítulo, no forman parte de la campaña.
// Las descripciones de Opposing Force resumen el texto que acompaña a cada mapa (gearbox/maps/*.txt).
const eggs: Source = {
  title: "Easter eggs - Combine OverWiki",
  url: "https://combineoverwiki.net/wiki/Easter_eggs",
  kind: "wiki",
};

export const multiplayerMaps: Entry[] = [
  {
    id: "mp-boot-camp",
    slug: "multijugador-boot-camp",
    name: "Boot Camp",
    category: "maps",
    details: { mapFiles: ["boot_camp"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como boot_camp.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-bounce",
    slug: "multijugador-bounce",
    name: "Bounce",
    category: "maps",
    details: { mapFiles: ["bounce"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como bounce.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-contamination",
    slug: "multijugador-contamination",
    name: "Contamination",
    category: "maps",
    details: { mapFiles: ["contamination"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como contamination.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-crossfire",
    slug: "multijugador-crossfire",
    name: "Crossfire",
    category: "maps",
    details: { mapFiles: ["crossfire"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como crossfire.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-datacore",
    slug: "multijugador-datacore",
    name: "Datacore",
    category: "maps",
    details: { mapFiles: ["datacore"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como datacore.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-disposal",
    slug: "multijugador-disposal",
    name: "Disposal",
    category: "maps",
    details: { mapFiles: ["disposal"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como disposal.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-doublecross",
    slug: "multijugador-doublecross",
    name: "Doublecross",
    category: "maps",
    details: { mapFiles: ["doublecross"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como doublecross.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-frenzy",
    slug: "multijugador-frenzy",
    name: "Frenzy",
    category: "maps",
    details: { mapFiles: ["frenzy"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como frenzy.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-gasworks",
    slug: "multijugador-gasworks",
    name: "Gasworks",
    category: "maps",
    details: { mapFiles: ["gasworks"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como gasworks.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-lambda-bunker",
    slug: "multijugador-lambda-bunker",
    name: "Lambda Bunker",
    category: "maps",
    details: { mapFiles: ["lambda_bunker"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como lambda_bunker.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-pool-party",
    slug: "multijugador-pool-party",
    name: "Pool Party",
    category: "maps",
    details: { mapFiles: ["pool_party"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como pool_party.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-rapidcore",
    slug: "multijugador-rapidcore",
    name: "Rapidcore",
    category: "maps",
    details: { mapFiles: ["rapidcore"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como rapidcore.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-rocket-frenzy",
    slug: "multijugador-rocket-frenzy",
    name: "Rocket Frenzy",
    category: "maps",
    details: { mapFiles: ["rocket_frenzy"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como rocket_frenzy.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-rustmill",
    slug: "multijugador-rustmill",
    name: "Rustmill",
    category: "maps",
    details: { mapFiles: ["rustmill"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como rustmill.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-snark-pit",
    slug: "multijugador-snark-pit",
    name: "Snark Pit",
    category: "maps",
    details: { mapFiles: ["snark_pit"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como snark_pit.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-stalkyard",
    slug: "multijugador-stalkyard",
    name: "Stalkyard",
    category: "maps",
    details: { mapFiles: ["stalkyard"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como stalkyard.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-subtransit",
    slug: "multijugador-subtransit",
    name: "Subtransit",
    category: "maps",
    details: { mapFiles: ["subtransit"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como subtransit.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-undertow",
    slug: "multijugador-undertow",
    name: "Undertow",
    category: "maps",
    details: { mapFiles: ["undertow"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como undertow.",
    notes: [
      "Entre sus bloques está escondida la firma del diseñador de niveles Dario Casali.",
    ],
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"], eggs],
  },
  {
    id: "mp-xen-dm",
    slug: "multijugador-xen-dm",
    name: "Xen DM",
    category: "maps",
    details: { mapFiles: ["xen_dm"] },
    summary:
      "Mapa del multijugador de Half-Life, incluido en el juego como xen_dm.",
    appearances: [{ gameId: "half-life" }],
    sources: [steamSources["half-life"]],
  },
  {
    id: "mp-op4-bootcamp",
    slug: "multijugador-op4-bootcamp",
    name: "Bootcamp",
    category: "maps",
    details: { mapFiles: ["op4_bootcamp"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_bootcamp.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-datacore",
    slug: "multijugador-op4-datacore",
    name: "Datacore",
    category: "maps",
    details: { mapFiles: ["op4_datacore"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_datacore.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-demise",
    slug: "multijugador-op4-demise",
    name: "Demise",
    category: "maps",
    details: { mapFiles: ["op4_demise"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_demise.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-disposal",
    slug: "multijugador-op4-disposal",
    name: "Disposal",
    category: "maps",
    details: { mapFiles: ["op4_disposal"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_disposal.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-gasworks",
    slug: "multijugador-op4-gasworks",
    name: "Gasworks",
    category: "maps",
    details: { mapFiles: ["op4_gasworks"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_gasworks.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-kbase",
    slug: "multijugador-op4-kbase",
    name: "K-Base",
    category: "maps",
    details: { mapFiles: ["op4_kbase"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_kbase.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-kndyone",
    slug: "multijugador-op4-kndyone",
    name: "Kndyone",
    category: "maps",
    details: { mapFiles: ["op4_kndyone"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_kndyone.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-meanie",
    slug: "multijugador-op4-meanie",
    name: "Meanie",
    category: "maps",
    details: { mapFiles: ["op4_meanie"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_meanie.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-outpost",
    slug: "multijugador-op4-outpost",
    name: "Outpost",
    category: "maps",
    details: { mapFiles: ["op4_outpost"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_outpost.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-park",
    slug: "multijugador-op4-park",
    name: "Park",
    category: "maps",
    details: { mapFiles: ["op4_park"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_park.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-repent",
    slug: "multijugador-op4-repent",
    name: "Repent",
    category: "maps",
    details: { mapFiles: ["op4_repent"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_repent.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-rubble",
    slug: "multijugador-op4-rubble",
    name: "Rubble",
    category: "maps",
    details: { mapFiles: ["op4_rubble"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_rubble.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4-xendance",
    slug: "multijugador-op4-xendance",
    name: "Xendance",
    category: "maps",
    details: { mapFiles: ["op4_xendance"] },
    summary:
      "Mapa de combate multijugador de Opposing Force, incluido en el juego como op4_xendance.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4cp-park",
    slug: "multijugador-op4cp-park",
    name: "Paradox Park",
    category: "maps",
    details: { mapFiles: ["op4cp_park"] },
    summary:
      "Mapa de puntos de control: hay que tomar los cuatro puntos del parque. Cada uno da un punto a su equipo cada 30 segundos.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-biodomes",
    slug: "multijugador-op4ctf-biodomes",
    name: "Black Mesa Biodomes",
    category: "maps",
    details: { mapFiles: ["op4ctf_biodomes"] },
    summary:
      "Un biodomo experimental que simulaba Xen, dividido en cuadrantes. Los soldados toman uno como cuartel general y empieza la lucha por las cúpulas.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-chasm",
    slug: "multijugador-op4ctf-chasm",
    name: "Chasm",
    category: "maps",
    details: { mapFiles: ["op4ctf_chasm"] },
    summary:
      "Un abismo entre búnkeres de misiles abandonados: los civiles se atrincheran en el del oeste y los soldados usan el del este como puesto de mando.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-crash",
    slug: "multijugador-op4ctf-crash",
    name: "Crash Site",
    category: "maps",
    details: { mapFiles: ["op4ctf_crash"] },
    summary:
      "Los soldados acampan junto a su nave accidentada mientras científicos y guardias se arman al otro lado. Alcantarillas y túneles permiten flanquear.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-dam",
    slug: "multijugador-op4ctf-dam",
    name: "Hydro-Electric Dam",
    category: "maps",
    details: { mapFiles: ["op4ctf_dam"] },
    summary:
      "Unos civiles toman un puesto de seguridad de una presa de Black Mesa y un pelotón acude a desalojarlos.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-gunyard",
    slug: "multijugador-op4ctf-gunyard",
    name: "Gun Yard",
    category: "maps",
    details: { mapFiles: ["op4ctf_gunyard"] },
    summary:
      "Almacenes y armeros abandonados del antiguo silo de misiles: los civiles van a por armas y los soldados les esperan.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-hairball",
    slug: "multijugador-op4ctf-hairball",
    name: "HairBall",
    category: "maps",
    details: { mapFiles: ["op4ctf_hairball"] },
    summary:
      "Una helada en las cumbres sobre Black Mesa deja dos pequeños grupos aislados, luchando por los búnkeres de suministros.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-mortar",
    slug: "multijugador-op4ctf-mortar",
    name: "Mortar",
    category: "maps",
    details: { mapFiles: ["op4ctf_mortar"] },
    summary:
      "Los civiles capturan un mortero y una fortificación; hay que elegir entre los puestos de francotirador y las armas montadas.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-power",
    slug: "multijugador-op4ctf-power",
    name: "Power Struggle",
    category: "maps",
    details: { mapFiles: ["op4ctf_power"] },
    summary:
      "Un grupo que busca al doctor Rosenberg entra en una antigua instalación de refrigeración y es interceptado por un pelotón.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-repent",
    slug: "multijugador-op4ctf-repent",
    name: "Repentagram x2",
    category: "maps",
    details: { mapFiles: ["op4ctf_repent"] },
    summary:
      "Dos torres en forma de pentágono y pentagrama separadas por una pared de roca, que los soldados revientan para atacar.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-wonderland",
    slug: "multijugador-op4ctf-wonderland",
    name: "The Wonderland",
    category: "maps",
    details: { mapFiles: ["op4ctf_wonderland"] },
    summary:
      "Búnkeres nevados y un río helado en las cumbres, donde los soldados atacan desde un búnker capturado.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
  {
    id: "mp-op4ctf-xendance",
    slug: "multijugador-op4ctf-xendance",
    name: "Xendance",
    category: "maps",
    details: { mapFiles: ["op4ctf_xendance"] },
    summary:
      "Las grietas dimensionales teletransportan a Xen a grupos enteros en plena batalla.",
    appearances: [{ gameId: "half-life-opposing-force" }],
    sources: [steamSources["half-life-opposing-force"]],
  },
];
