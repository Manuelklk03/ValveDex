import { describe, expect, it } from "vitest";
import { getGameTeams } from "@/data/game-teams";
import { getGameSections } from "@/features/games/get-game-sections";
import { getSectionEntries } from "@/features/games/get-section-entries";

const deletedScenes = "counter-strike-condition-zero-deleted-scenes";
const conditionZero = "counter-strike-condition-zero";

const ids = (gameId: string) => getGameSections(gameId).map((s) => s.id);

describe("Deleted Scenes como campaña", () => {
  it("tiene misiones y no bandos ni modos de partida", () => {
    const sections = getGameSections(deletedScenes);

    expect(sections.find((s) => s.id === "maps")?.name).toBe("Misiones");
    expect(ids(deletedScenes)).not.toContain("teams");
    expect(ids(deletedScenes)).not.toContain("modes");
  });

  it("no ofrece selector de bando y no lista los bandos", () => {
    expect(getGameTeams(deletedScenes)).toEqual([]);
    expect(getSectionEntries(deletedScenes, "teams")).toEqual([]);
  });

  it("Condition Zero conserva sus bandos y modos", () => {
    expect(ids(conditionZero)).toEqual(
      expect.arrayContaining(["teams", "modes"]),
    );
    expect(getGameTeams(conditionZero).length).toBeGreaterThan(0);
    expect(
      getSectionEntries(conditionZero, "teams").map(({ entry }) => entry.name),
    ).toEqual(expect.arrayContaining(["Terroristas", "Antiterroristas"]));
  });
});
