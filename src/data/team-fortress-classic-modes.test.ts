import { describe, expect, it } from "vitest";
import { getSectionEntries } from "@/features/games/get-section-entries";

const names = (gameId: string, category: "modes" | "teams") =>
  getSectionEntries(gameId, category).map(({ entry }) => entry.name);

describe("modos y equipos de Team Fortress Classic", () => {
  it("Classic tiene sus tres escenarios y no los de Team Fortress 2", () => {
    const modes = names("team-fortress-classic", "modes");

    expect(modes).toEqual(
      expect.arrayContaining([
        "Capturar la bandera",
        "Control territorial",
        "Escolta",
      ]),
    );
    expect(modes).not.toContain("Carga");
    expect(modes).not.toContain("Mann vs. Machine");
  });

  it("Classic tiene solo los equipos RED y BLU", () => {
    const teams = names("team-fortress-classic", "teams");

    expect(teams).toEqual(expect.arrayContaining(["RED", "BLU"]));
    expect(teams).not.toContain("GRAY");
  });

  it("la Escolta no sale en Team Fortress 2", () => {
    expect(names("team-fortress-2", "modes")).not.toContain("Escolta");
  });
});
