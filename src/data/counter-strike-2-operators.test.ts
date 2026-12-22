import { describe, expect, it } from "vitest";
import {
  counterStrike2Operators,
  counterStrike2OperatorTeams,
} from "@/data/counter-strike-2-operators";
import { operatorLore } from "@/data/counter-strike-2-operator-lore";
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

  it("salen en Global Offensive con el mismo bando y no en los demás juegos de Counter-Strike", () => {
    const goSection = getSectionEntries(
      "counter-strike-global-offensive",
      "characters",
    );

    for (const operator of counterStrike2Operators) {
      const found = goSection.find(({ entry }) => entry.id === operator.id);
      expect(found?.teams, operator.id).toEqual(
        counterStrike2OperatorTeams[operator.id],
      );
    }

    for (const gameId of [
      "counter-strike",
      "counter-strike-source",
      "counter-strike-condition-zero",
    ]) {
      const other = getSectionEntries(gameId, "characters");

      for (const operator of counterStrike2Operators) {
        expect(
          other.some(({ entry }) => entry.id === operator.id),
          `${operator.id} en ${gameId}`,
        ).toBe(false);
      }
    }
  });

  it("cada operador tiene su imagen de inventario, igual en los dos juegos", () => {
    for (const operator of counterStrike2Operators) {
      const [cs2, go] = operator.appearances;

      expect(cs2.images?.original?.src, operator.id).toBe(
        `/images/entries/${operator.id}-counter-strike-2.webp`,
      );
      expect(go.images?.original?.src, operator.id).toBe(
        cs2.images?.original?.src,
      );
    }
  });

  it("cada operador tiene una descripción propia, sin repetir, y una colección", () => {
    const keys = counterStrike2Operators.map((entry) =>
      entry.id.replace("cs2-agent-", "").replaceAll("-", "_"),
    );

    expect(Object.keys(operatorLore).sort()).toEqual([...keys].sort());
    for (const key of keys) {
      expect(operatorLore[key].text.length, key).toBeGreaterThan(60);
    }
    // Las variantes de Crasswater comparten texto a propósito; el resto, no
    const texts = keys.map((key) => operatorLore[key].text);
    expect(texts.length - new Set(texts).size).toBeLessThanOrEqual(2);
  });
});
