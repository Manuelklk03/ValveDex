import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { galleryShots } from "./entry-gallery";

describe("galería «En el juego»", () => {
  it("cada captura tiene su archivo y apunta a fichas que existen", () => {
    const ids = new Set(entries.map((entry) => entry.id));
    for (const { image, ids: used } of galleryShots) {
      expect(existsSync(`public${image.src}`), image.src).toBe(true);
      for (const id of used) expect(ids.has(id), id).toBe(true);
    }
  });
});
