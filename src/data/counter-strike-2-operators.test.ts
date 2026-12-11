import { describe, expect, it } from "vitest";
import {
  counterStrike2Operators,
  counterStrike2OperatorTeams,
} from "@/data/counter-strike-2-operators";
import { getSectionEntries } from "@/features/games/get-section-entries";

describe("operadores de Counter-Strike 2", () => {
  it("cada operador tiene id y slug propios y un bando", () => {
    const ids = counterStrike2Operators.map((entry) => entry.id);
    const slugs = counterStrike2Operators.map((entry) => entry.slug);

    expect(counterStrike2Operators.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);
    // El slug sale de la clave del juego, no del nombre: corregir un nombre no rompe enlaces
    expect(
      slugs.every((slug) => /^operador-(ctm|tm)-[a-z0-9-]+$/.test(slug)),
    ).toBe(true);

    for (const id of ids) {
      expect(["ct", "t"]).toContain(counterStrike2OperatorTeams[id]?.[0]);
    }
  });

  it("salen en «Operadores» de Counter-Strike 2 con el bando elegido", () => {
    const section = getSectionEntries("counter-strike-2", "characters");

    for (const operator of counterStrike2Operators) {
      const found = section.find(({ entry }) => entry.id === operator.id);
      expect(found?.teams).toEqual(counterStrike2OperatorTeams[operator.id]);
    }
  });

  it("no aparecen en los demás juegos de Counter-Strike", () => {
    const other = getSectionEntries(
      "counter-strike-global-offensive",
      "characters",
    );

    for (const operator of counterStrike2Operators) {
      expect(other.some(({ entry }) => entry.id === operator.id)).toBe(false);
    }
  });
});
