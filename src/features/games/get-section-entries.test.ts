import { describe, expect, it } from "vitest";
import { getEntrySiblings } from "@/features/catalog/get-entries";
import { getSectionEntries, getTeamLeaders } from "./get-section-entries";

const names = (gameId: string, category: "characters" | "enemies") =>
  getSectionEntries(gameId, category);

function visibleFor(
  gameId: string,
  category: "characters" | "enemies",
  team: string,
) {
  return names(gameId, category)
    .filter((item) => !item.teams || item.teams.includes(team))
    .map((item) => item.entry.id);
}

describe("getSectionEntries", () => {
  it("en Counter-Strike muestra tu bando en personajes y no pone al rival en enemigos", () => {
    const game = "counter-strike-source";

    expect(visibleFor(game, "characters", "t")).toContain(
      "cs-char-phoenix-connexion",
    );
    expect(visibleFor(game, "characters", "t")).not.toContain("cs-char-sas");
    // Los bandos son equipos: ninguna unidad rival es un «enemigo»
    expect(visibleFor(game, "enemies", "t")).not.toContain("cs-char-sas");
    expect(visibleFor(game, "enemies", "ct")).not.toContain(
      "cs-char-phoenix-connexion",
    );
  });

  it("deja las fichas sin equipo en su apartado y con todos los equipos", () => {
    const game = "counter-strike-source";

    expect(visibleFor(game, "characters", "t")).toContain("cs-char-hostage");
    expect(visibleFor(game, "characters", "ct")).toContain("cs-char-hostage");
    expect(visibleFor(game, "enemies", "t")).not.toContain("cs-char-hostage");
  });

  it("en Team Fortress 2 los robots son enemigos de todos y no salen en «Clases»", () => {
    const game = "team-fortress-2";

    for (const team of ["red", "blu", "gray"]) {
      expect(visibleFor(game, "characters", team)).not.toContain(
        "tf-enemy-scout-robot",
      );
    }
    for (const team of ["red", "blu"]) {
      expect(visibleFor(game, "enemies", team)).toContain(
        "tf-enemy-scout-robot",
      );
    }
  });

  it("GRAY no se elige: sus robots y Gray Mann salen para RED y BLU, sin depender del equipo", () => {
    const game = "team-fortress-2";
    const robot = getSectionEntries(game, "enemies").find(
      (item) => item.entry.id === "tf-enemy-scout-robot",
    );
    const grayMann = getSectionEntries(game, "characters").find(
      (item) => item.entry.id === "tf-char-gray-mann",
    );

    expect(robot?.teams).toBeUndefined();
    expect(grayMann?.teams).toBeUndefined();
    expect(grayMann?.group).toBe("leader");
    expect(visibleFor(game, "enemies", "red")).toContain(
      "tf-enemy-scout-robot",
    );
    expect(visibleFor(game, "enemies", "blu")).toContain(
      "tf-enemy-scout-robot",
    );
  });

  it("los robots de Team Fortress 2 siguen agrupados como robots en Enemigos", () => {
    const robot = getSectionEntries("team-fortress-2", "enemies").find(
      (item) => item.entry.id === "tf-enemy-scout-robot",
    );

    expect(robot?.group).toBe("robots");
  });

  it("Saxton Hale, la Administradora y Miss Pauling son neutrales y se ven con todos los equipos", () => {
    const game = "team-fortress-2";

    for (const id of [
      "tf-char-saxton-hale",
      "tf-char-administrator",
      "tf-char-miss-pauling",
    ]) {
      const item = getSectionEntries(game, "characters").find(
        (entry) => entry.entry.id === id,
      );

      expect(item?.group, id).toBe("neutral");
      expect(item?.teams, id).toBeUndefined();
    }
  });

  it("los mercenarios son personajes de RED y BLU y nunca enemigos", () => {
    const game = "team-fortress-2";

    for (const team of ["red", "blu", "gray"]) {
      expect(visibleFor(game, "enemies", team)).not.toContain("tf-heavy");
    }
    expect(visibleFor(game, "characters", "red")).toContain("tf-heavy");
    expect(visibleFor(game, "characters", "gray")).not.toContain("tf-heavy");
  });

  it("un juego sin equipos devuelve las fichas de la categoría, sin equipos", () => {
    const items = getSectionEntries("half-life", "enemies");

    expect(items.length).toBeGreaterThan(0);
    expect(items.every((item) => !item.teams && !item.isRival)).toBe(true);
  });
});

describe("getTeamLeaders", () => {
  it("da un hermano Mann a cada equipo de Team Fortress 2", () => {
    const leaders = getTeamLeaders("team-fortress-2");

    expect(leaders.red?.name).toBe("Redmond Mann");
    expect(leaders.blu?.name).toBe("Blutarch Mann");
    expect(leaders.gray?.name).toBe("Gray Mann");
  });

  it("no da líderes a un juego que no los tiene", () => {
    expect(getTeamLeaders("counter-strike-source")).toEqual({});
  });
});

describe("navegación de la ficha", () => {
  it("las vecinas de una ficha siguen la lista y el orden de su apartado", () => {
    const list = getSectionEntries("team-fortress-2", "enemies").map(
      (item) => item.entry,
    );
    const robot = list.find((entry) => entry.id === "tf-enemy-scout-robot");

    expect(robot).toBeDefined();
    if (!robot) return;

    const index = list.indexOf(robot);
    const siblings = getEntrySiblings(robot, "team-fortress-2", 4, list);

    expect(siblings.previous?.id).toBe(list[index - 1]?.id);
    expect(siblings.next?.id).toBe(list[index + 1]?.id);
    // Los mercenarios ya no son enemigos
    expect(list.some((entry) => entry.id === "tf-heavy")).toBe(false);
  });
});
