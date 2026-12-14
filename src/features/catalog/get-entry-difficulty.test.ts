import { describe, expect, it } from "vitest";
import { getEntries } from "@/features/catalog/get-entries";
import { getEntryDifficulty } from "./get-entry-facts";

describe("cifras por dificultad de una ficha", () => {
  const find = (id: string) => {
    const entry = getEntries().find((item) => item.id === id);
    if (!entry) throw new Error(`Falta la ficha ${id}`);
    return entry;
  };

  it("un arma con daño por dificultad enseña «Daño» y sus tres valores", () => {
    const difficulty = getEntryDifficulty(find("crowbar"));

    expect(difficulty?.label).toBe("Daño");
    expect(difficulty?.values).toEqual({ easy: 10, medium: 10, hard: 10 });
  });

  it("un enemigo con salud por dificultad enseña «Salud»", () => {
    const difficulty = getEntryDifficulty(find("headcrab"));

    expect(difficulty?.label).toBe("Salud");
    expect(difficulty?.values.hard).toBeGreaterThan(
      difficulty?.values.easy ?? 0,
    );
  });

  it("una ficha sin cifras por dificultad no enseña barras", () => {
    expect(getEntryDifficulty(find("gordon-freeman"))).toBeUndefined();
  });
});
