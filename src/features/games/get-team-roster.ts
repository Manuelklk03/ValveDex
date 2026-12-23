import { entryTeams } from "@/data/game-teams";
import {
  getSectionEntries,
  groupOrder,
  type SectionEntry,
} from "./get-section-entries";

// Las fichas de equipo de Team Fortress («tf-team-red») son la página de su equipo
export function getTeamIdOfEntry(entryId: string): string | undefined {
  return /^tf-team-(.+)$/.exec(entryId)?.[1];
}

// Miembros que se listan en la página de un equipo: los suyos y los que no son de ningún equipo (neutrales y demás
// personajes), en el orden de los grupos. Los robots de GRAY son fichas de enemigo, así que se miran las dos listas.
export function getTeamRoster(gameId: string, teamId: string): SectionEntry[] {
  const members = [
    ...getSectionEntries(gameId, "characters"),
    ...getSectionEntries(gameId, "enemies").filter((item) =>
      entryTeams[item.entry.id]?.includes(teamId),
    ),
  ];

  return members
    .filter((item) => {
      const bound = entryTeams[item.entry.id];
      return !bound || bound.includes(teamId);
    })
    .sort((a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group));
}
