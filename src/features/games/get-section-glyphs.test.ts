import { readdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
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

  it("el glifo de la saga gana al genérico", () => {
    const glyphs = getSectionGlyphs(
      ["lore", "maps"],
      (file) => file.endsWith("portal-lore.webp") || file.includes("section-"),
      undefined,
      "portal",
    );
    expect(glyphs.lore).toEqual({
      src: "/images/glyphs/portal-lore.webp",
      width: 720,
      height: 720,
    });
    expect(glyphs.maps?.src).toBe("/images/glyphs/section-maps.webp");
  });

  it("sin archivos no devuelve ninguno", () => {
    expect(getSectionGlyphs(["lore", "maps"], () => false)).toEqual({});
  });

  it("la sala de mapas usa el plano del juego si existe", () => {
    const glyphs = getSectionGlyphs(
      ["maps", "lore"],
      (file) => file.endsWith("plan-left-4-dead.webp"),
      "left-4-dead",
    );
    expect(glyphs.maps).toEqual({
      src: "/images/maps/plan-left-4-dead.webp",
      width: 1200,
      height: 800,
    });
    expect(glyphs.lore).toBeUndefined();
  });

  it("sin plano, la sala de mapas vuelve a su glifo", () => {
    const glyphs = getSectionGlyphs(
      ["maps"],
      (file) => file.endsWith("section-maps.webp"),
      "left-4-dead",
    );
    expect(glyphs.maps?.src).toBe("/images/glyphs/section-maps.webp");
  });

  it("cada plano de mapa pertenece a un juego y mide 1200 × 800", async () => {
    const dir = path.join(process.cwd(), "public", "images", "maps");
    const plans = readdirSync(dir).filter((file) => file.startsWith("plan-"));
    expect(plans.length).toBeGreaterThan(0);
    const ids = new Set(games.map((game) => game.id));
    for (const file of plans) {
      expect(ids.has(file.replace(/^plan-/, "").replace(/\.webp$/, ""))).toBe(
        true,
      );
      const meta = await sharp(path.join(dir, file)).metadata();
      expect([meta.width, meta.height]).toEqual([1200, 800]);
    }
  });

  it("hay un glifo de 1000 × 1000 por cada tipo de apartado", async () => {
    const ids = [
      "lore",
      "maps",
      "weapons",
      "characters",
      "enemies",
      "trivia",
      "easter-eggs",
      "modes",
      "teams",
    ] as const;
    const glyphs = getSectionGlyphs([...ids]);
    expect(Object.keys(glyphs).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const file = path.join(process.cwd(), "public", glyphs[id]!.src);
      const meta = await sharp(file).metadata();
      expect([meta.width, meta.height]).toEqual([1000, 1000]);
    }
  });

  it("cada saga tiene un glifo propio de 720 × 720 por apartado", async () => {
    const dir = path.join(process.cwd(), "public", "images", "glyphs");
    const own = readdirSync(dir).filter((file) => !file.startsWith("section-"));
    expect(own).toHaveLength(45);
    for (const file of own) {
      const meta = await sharp(path.join(dir, file)).metadata();
      expect([meta.width, meta.height]).toEqual([720, 720]);
    }
  });
});
