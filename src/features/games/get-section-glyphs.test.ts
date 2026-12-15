import { describe, expect, it } from "vitest";
import { getSectionGlyphs } from "./get-section-glyphs";

describe("getSectionGlyphs", () => {
  it("solo devuelve glifo de los apartados cuyo archivo existe", () => {
    const glyphs = getSectionGlyphs(
      ["lore", "maps", "trivia"],
      (file) =>
        file.endsWith("section-lore.webp") ||
        file.endsWith("section-trivia.webp"),
    );
    expect(Object.keys(glyphs).sort()).toEqual(["lore", "trivia"]);
    expect(glyphs.lore).toEqual({
      src: "/images/glyphs/section-lore.webp",
      width: 1000,
      height: 1000,
    });
  });

  it("sin archivos no devuelve ninguno", () => {
    expect(getSectionGlyphs(["lore", "maps"], () => false)).toEqual({});
  });
});
