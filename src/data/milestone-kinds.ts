// Qué es cada hito de la historia de Valve: un juego (con su saga, si la tiene), la plataforma Steam, un
// dispositivo o la empresa (que incluye su tecnología y sus eventos, como Source 2 o The International). Se guarda aparte de los hitos para no tocar sus textos ni sus fuentes.

export type MilestoneKind = "game" | "platform" | "hardware" | "company";

export const milestoneKindLabels: Record<MilestoneKind, string> = {
  game: "Juegos",
  platform: "Steam",
  hardware: "Hardware",
  company: "Empresa y eventos",
};

type KindEntry = { kind: MilestoneKind; universeId?: string };

const game = (universeId?: string): KindEntry => ({ kind: "game", universeId });
const hardware: KindEntry = { kind: "hardware" };
const company: KindEntry = { kind: "company" };

export const milestoneKinds: Record<string, KindEntry> = {
  "valve-founded": company,
  "counter-strike-source-release": game("counter-strike"),
  "opposing-force-release": game("half-life"),
  "harrington-leaves": company,
  "blue-shift-release": game("half-life"),
  "bellevue-move": company,
  "day-of-defeat-source": game(),
  "lost-coast": game("half-life"),
  "episode-one-release": game("half-life"),
  "turtle-rock-acquired": company,
  "left-4-dead-2-release": game("left-4-dead"),
  "half-life-release": game("half-life"),
  "team-fortress-classic": game("team-fortress"),
  "counter-strike-beta": game("counter-strike"),
  "counter-strike-valve": company,
  "sierra-agreement": company,
  "steam-launch": { kind: "platform" },
  "valve-office-2010": company,
  "valve-lincoln-square": company,
  "steamworks-release": { kind: "platform" },
  "steam-cloud": { kind: "platform" },
  "steam-macos": { kind: "platform" },
  "steam-linux": { kind: "platform" },
  "steam-greenlight": { kind: "platform" },
  "steam-direct": { kind: "platform" },
  "day-of-defeat-retail": game(),
  "half-life-2-leak": company,
  "half-life-2-release": game("half-life"),
  "orange-box": game(),
  "orange-box-release": game(),
  "left-4-dead-release": game("left-4-dead"),
  "portal-2-release": game("portal"),
  "the-international-2011": company,
  "csgo-release": game("counter-strike"),
  "dota-2-release": game(),
  "dota-2-launch-date": game(),
  "source-2-announced": company,
  "steam-machines": hardware,
  "htc-vive": hardware,
  artifact: game(),
  "valve-index": hardware,
  "half-life-alyx": game("half-life"),
  "steam-deck-announced": hardware,
  "steam-deck-release": hardware,
  "steam-deck-oled-announced": hardware,
  "counter-strike-2": game("counter-strike"),
  "deadlock-beta": game(),
  "hardware-2025-announcement": hardware,
  "steam-controller-2026-release": hardware,
  "steam-machine-2026-release": hardware,
  "steam-frame-2026-release": hardware,
};

// Hitos que son el lanzamiento de un solo juego del catálogo: su portada y su hub salen en la historia. Es una
// lista explícita y no una búsqueda por nombre, porque «Half-Life» aparece en casi todos los hitos
export const milestoneGames: Record<string, string> = {
  "half-life-release": "half-life",
  "counter-strike-source-release": "counter-strike-source",
  "opposing-force-release": "half-life-opposing-force",
  "episode-one-release": "half-life-2-episode-one",
  "left-4-dead-2-release": "left-4-dead-2",
  "team-fortress-classic": "team-fortress-classic",
  "counter-strike-beta": "counter-strike",
  "half-life-2-release": "half-life-2",
  "left-4-dead-release": "left-4-dead",
  "portal-2-release": "portal-2",
  "csgo-release": "counter-strike-global-offensive",
  "half-life-alyx": "half-life-alyx",
  "counter-strike-2": "counter-strike-2",
};
