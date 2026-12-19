import { describe, expect, it } from "vitest";
import { getGameTeams, getSelectableTeams } from "./game-teams";

describe("getSelectableTeams", () => {
  it("GRAY existe en Team Fortress 2 pero no se puede elegir", () => {
    expect(getGameTeams("team-fortress-2").map((team) => team.id)).toContain(
      "gray",
    );
    expect(
      getSelectableTeams("team-fortress-2").map((team) => team.id),
    ).toEqual(["red", "blu"]);
  });

  it("los demás juegos con equipos conservan todos los suyos", () => {
    expect(
      getSelectableTeams("counter-strike-2").map((team) => team.id),
    ).toEqual(["t", "ct"]);
  });
});
