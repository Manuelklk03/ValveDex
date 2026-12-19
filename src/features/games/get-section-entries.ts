import type { Entry, EntryCategory } from "@/domain/entry";
import {
  entryTeams,
  getGameTeams,
  leaderIds,
  mercenaryIds,
  neutralIds,
  unselectableTeamIds,
} from "@/data/game-teams";
import {
  getEntries,
  getEntriesByGameAndCategory,
} from "@/features/catalog/get-entries";

export type SectionGroup =
  "leader" | "mercenaries" | "neutral" | "robots" | "units" | "others";

// Orden en que se pintan los grupos de un apartado
export const groupOrder: SectionGroup[] = [
  "leader",
  "mercenaries",
  "neutral",
  "robots",
  "units",
  "others",
];

export type SectionEntry = {
  entry: Entry;
  // Equipos con los que se ve en este apartado; sin él, se ve con todos
  teams?: string[];
  // En «Enemigos», la ficha de un equipo rival (un personaje o un mercenario del otro bando)
  isRival: boolean;
  group: SectionGroup;
};

function getGroup(entry: Entry, isBound: boolean): SectionGroup {
  if (leaderIds.has(entry.id)) return "leader";
  if (mercenaryIds.has(entry.id)) return "mercenaries";
  if (neutralIds.has(entry.id)) return "neutral";
  if (!isBound) return "others";
  // Una ficha de enemigo ligada a un equipo es un robot de GRAY; las demás, unidades de su bando
  return entry.category === "enemies" ? "robots" : "units";
}

// Fichas de un apartado de un juego. En los juegos con equipos, «Personajes» depende del equipo elegido (cada
// ficha ligada a un equipo sale con el suyo) y «Enemigos» solo recoge criaturas y robots, que se ven siempre.
export function getSectionEntries(
  gameId: string,
  category: EntryCategory,
): SectionEntry[] {
  const teamIds = getGameTeams(gameId).map((team) => team.id);
  const plain = (entry: Entry): SectionEntry => ({
    entry,
    isRival: false,
    group: getGroup(entry, false),
  });

  if (
    teamIds.length === 0 ||
    (category !== "characters" && category !== "enemies")
  ) {
    return getEntriesByGameAndCategory(gameId, category).map(plain);
  }

  const byGroup = (a: SectionEntry, b: SectionEntry) =>
    groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group);

  const pool = [
    ...getEntriesByGameAndCategory(gameId, "characters"),
    ...getEntriesByGameAndCategory(gameId, "enemies"),
  ];

  return pool
    .flatMap((entry): SectionEntry[] => {
      const bound = (entryTeams[entry.id] ?? []).filter((id) =>
        teamIds.includes(id),
      );

      // Una ficha ligada solo a un equipo que no se elige (GRAY) sale para todos, con su grupo
      const selectable = bound.filter((id) => !unselectableTeamIds.has(id));
      const forEveryone = bound.length > 0 && selectable.length === 0;

      // Los robots y las criaturas son enemigos de todos los equipos, no personajes de ninguno
      if (entry.category === "enemies") {
        if (category !== "enemies") return [];
        // Los robots de GRAY siguen agrupados como «Robots» y los ven RED y BLU
        if (bound.length === 0) return [plain(entry)];

        return [
          {
            ...plain(entry),
            teams: forEveryone
              ? undefined
              : teamIds.filter((id) => !bound.includes(id)),
            group: "robots",
          },
        ];
      }

      if (bound.length === 0) {
        return category === "characters" ? [plain(entry)] : [];
      }

      // Los equipos son equipos, no enemigos: un mercenario o una unidad del otro bando no sale en «Enemigos»
      if (category !== "characters") return [];

      return [
        {
          entry,
          teams: forEveryone ? undefined : selectable,
          isRival: false,
          group: getGroup(entry, true),
        },
      ];
    })
    .sort(byGroup);
}

// Equipo rival cuya versión de la ficha se enseña a cada equipo en «Enemigos» (RED ve al mercenario BLU)
export function getRivalTeam(
  entryId: string,
  teamId: string,
): string | undefined {
  return entryTeams[entryId]?.find((team) => team !== teamId);
}

export type TeamLeader = { name: string; slug: string };

// Líder de cada equipo del juego (Redmond Mann en RED, Blutarch en BLU y Gray Mann en GRAY)
export function getTeamLeaders(gameId: string): Record<string, TeamLeader> {
  const leaders: Record<string, TeamLeader> = {};

  for (const entry of getEntries()) {
    if (
      !leaderIds.has(entry.id) ||
      !entry.appearances.some((appearance) => appearance.gameId === gameId)
    ) {
      continue;
    }

    for (const team of entryTeams[entry.id] ?? []) {
      leaders[team] = { name: entry.name, slug: entry.slug };
    }
  }

  return leaders;
}
