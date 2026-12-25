import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getSectionBackdrops } from "./get-section-backdrops";

describe("getSectionBackdrops", () => {
  it("no repite fondo entre los apartados de un juego", () => {
    for (const game of games) {
      const srcs = Object.values(getSectionBackdrops(game.id));
      expect(new Set(srcs).size, game.id).toBe(srcs.length);
    }
  });

  it("da fondo propio a lore y curiosidades de Opposing Force", () => {
    const backdrops = getSectionBackdrops("half-life-opposing-force");
    expect(backdrops.lore).toBeDefined();
    expect(backdrops.lore).not.toBe(backdrops.maps);
    expect(backdrops.trivia).not.toBe(backdrops.maps);
  });
});
