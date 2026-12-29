import { describe, expect, it } from "vitest";
import { createContentTranslator, translateDeep } from "./content";

describe("content translation", () => {
  const t = createContentTranslator("en");

  it("translates joined credits piece by piece", () => {
    expect(
      t(
        "Render propio del modelo del juego (Half-Life) · también como modelo 3D (.glb) convertido del juego",
      ),
    ).toBe(
      "Our own render of the in-game model (Half-Life) · also as a 3D model (.glb) converted from the game",
    );
  });

  it("leaves identifiers alone and Spanish untouched", () => {
    expect(translateDeep(t, { slug: "Inicio", title: "Inicio" })).toEqual({
      slug: "Inicio",
      title: "Home",
    });
    expect(createContentTranslator("es")("Inicio")).toBe("Inicio");
  });
});
