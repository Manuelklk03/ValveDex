import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getSectionPreviews } from "./get-game-overview";
import { getSectionStatuses } from "./get-section-statuses";

describe("getSectionPreviews", () => {
  it("no repite la misma imagen en dos salas del mismo juego", () => {
    for (const game of games) {
      const statuses = getSectionStatuses(game.id);
      const previews = getSectionPreviews(game.id, statuses);
      const sources = statuses
        .map(({ section }) => previews[section.id]?.thumbnail?.src)
        .filter((src): src is string => Boolean(src));
      expect(new Set(sources).size, game.id).toBe(sources.length);
    }
  });
});
