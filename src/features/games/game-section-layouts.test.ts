import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getEntriesByGameAndCategory } from "@/features/catalog/get-entries";
import { getGameSections } from "./get-game-sections";
import { getSectionEntries } from "./get-section-entries";

describe("apartados por juego", () => {
  it("ningún juego con apartados propios deja fichas sin apartado", () => {
    for (const game of games) {
      const ids = new Set(
        getGameSections(game.id).map((section) => section.id),
      );
      for (const category of [
        "maps",
        "weapons",
        "characters",
        "enemies",
        "trivia",
        "easter-eggs",
        "modes",
        "teams",
      ] as const) {
        if (getEntriesByGameAndCategory(game.id, category).length === 0)
          continue;
        // Los personajes de Team Fortress salen en la página de su equipo (get-team-roster)
        if (category === "characters" && game.id.startsWith("team-fortress"))
          continue;
        expect(ids.has(category), `${game.id}: ${category}`).toBe(true);
      }
    }
  });

  it("Left 4 Dead llama infectados a sus enemigos y añade modos", () => {
    const names = Object.fromEntries(
      getGameSections("left-4-dead").map((section) => [
        section.id,
        section.name,
      ]),
    );

    expect(names.enemies).toBe("Infectados");
    expect(names.characters).toBe("Supervivientes");
    expect(names.modes).toBe("Modos");
  });

  it("Team Fortress 2 tiene equipos y modos, y sus enemigos son los robots", () => {
    const ids = getGameSections("team-fortress-2").map((section) => section.id);

    expect(ids).toEqual(expect.arrayContaining(["teams", "modes", "enemies"]));
    const enemies = getSectionEntries("team-fortress-2", "enemies").map(
      (item) => item.entry.id,
    );
    expect(enemies).toContain("tf-enemy-scout-robot");
  });

  it("Counter-Strike usa bandos y, en CS2, operadores; Half-Life conserva los suyos", () => {
    const name = (gameId: string, id: "teams" | "characters") =>
      getGameSections(gameId).find((section) => section.id === id)?.name;

    expect(name("counter-strike-source", "teams")).toBe("Bandos");
    expect(name("counter-strike-2", "characters")).toBe("Operadores");
    expect(getGameSections("half-life").map((section) => section.id)).toEqual([
      "lore",
      "maps",
      "weapons",
      "characters",
      "enemies",
      "trivia",
      "easter-eggs",
    ]);
  });
});
