import { describe, expect, it } from "vitest";
import { getEntriesByGameAndCategory } from "@/features/catalog/get-entries";
import { getSelectableTeams } from "@/data/game-teams";
import { getTeamIdOfEntry, getTeamRoster } from "./get-team-roster";

const ids = (gameId: string, teamId: string) =>
  getTeamRoster(gameId, teamId).map((item) => item.entry.id);

describe("getTeamRoster", () => {
  it("cada personaje de Team Fortress sale en la página de algún equipo", () => {
    for (const gameId of ["team-fortress-classic", "team-fortress-2"]) {
      const listed = new Set(
        ["red", "blu", "gray"].flatMap((teamId) => ids(gameId, teamId)),
      );
      for (const entry of getEntriesByGameAndCategory(gameId, "characters")) {
        expect(listed.has(entry.id), `${gameId}: ${entry.id}`).toBe(true);
      }
    }
  });

  it("RED y BLU comparten mercenarios y cada uno tiene su líder", () => {
    expect(getSelectableTeams("team-fortress-2")).toHaveLength(2);
    expect(ids("team-fortress-2", "red")).toContain("tf-scout");
    expect(ids("team-fortress-2", "blu")).toContain("tf-scout");
    expect(ids("team-fortress-2", "red")[0]).toBe("tf-char-redmond-mann");
    expect(ids("team-fortress-2", "red")).not.toContain(
      "tf-char-blutarch-mann",
    );
  });

  it("GRAY lista a Gray Mann y a sus robots, sin mercenarios", () => {
    const gray = ids("team-fortress-2", "gray");

    expect(gray).toContain("tf-char-gray-mann");
    expect(gray).toContain("tf-enemy-scout-robot");
    expect(gray).not.toContain("tf-scout");
  });

  it("solo las fichas de equipo tienen página de equipo", () => {
    expect(getTeamIdOfEntry("tf-team-blu")).toBe("blu");
    expect(getTeamIdOfEntry("tf-scout")).toBeUndefined();
  });
});
