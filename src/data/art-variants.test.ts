import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { artVariants } from "./art-variants";
import { games } from "./games";
import { universes } from "./universes";

describe("art variants", () => {
  it("belong to a real game or universe and their files exist", () => {
    const ids = [
      ...games.map((game) => game.id),
      ...universes.map((universe) => `universe:${universe.id}`),
    ];
    for (const [key, icons] of Object.entries(artVariants)) {
      expect(ids).toContain(key);
      for (const icon of icons)
        expect(existsSync(`public${icon.src}`)).toBe(true);
    }
  });
});
