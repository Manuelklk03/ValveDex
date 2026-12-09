import { describe, expect, it } from "vitest";
import { filterExploreItems, hasFilters, noFilters } from "./explore-filter";
import { getExploreItems } from "./explore-items";

const items = getExploreItems();

describe("filtro de /explorar", () => {
  it("sin filtros devuelve todas las fichas", () => {
    expect(filterExploreItems(items, noFilters)).toHaveLength(items.length);
    expect(hasFilters(noFilters)).toBe(false);
  });

  it("filtra por categoría y por universo a la vez", () => {
    const result = filterExploreItems(items, {
      q: "",
      category: "weapons",
      universe: "half-life",
    });
    expect(result.length).toBeGreaterThan(0);
    for (const item of result) {
      expect(item.category).toBe("weapons");
      expect(item.universeIds).toContain("half-life");
    }
  });

  it("busca sin tildes ni mayúsculas y pone el nombre antes que el resumen", () => {
    const result = filterExploreItems(items, {
      q: "PALANCA",
      category: "",
      universe: "",
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result[0].name.toLowerCase()).toContain("palanca");
  });

  it("encuentra una palabra que está al final de un resumen largo", () => {
    const long = items.find((item) => item.summary.length > 300);
    expect(long).toBeDefined();
    const word = long!.summary
      .split(/\s+/)
      .filter((w) => /^[a-záéíóúñ]{7,}$/i.test(w))
      .at(-1);
    expect(word).toBeDefined();
    const result = filterExploreItems(items, {
      q: word!,
      category: "",
      universe: "",
    });
    expect(result.map((item) => item.slug)).toContain(long!.slug);
  });

  it("un texto que no aparece no devuelve nada", () => {
    expect(
      filterExploreItems(items, { q: "zzzqqq", category: "", universe: "" }),
    ).toEqual([]);
  });

  it("cada ficha pertenece a algún universo", () => {
    for (const item of items) {
      expect(item.universeIds.length, item.slug).toBeGreaterThan(0);
    }
  });
});
