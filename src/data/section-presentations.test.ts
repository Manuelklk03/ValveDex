import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getGameSections } from "@/features/games/get-game-sections";
import { getSectionEntries } from "@/features/games/get-section-entries";
import { sectionPresentations } from "./section-presentations";

describe("presentaciones propias de apartado", () => {
  it("cada una apunta a un juego y a un apartado que ese juego tiene", () => {
    for (const [gameId, bySection] of Object.entries(sectionPresentations)) {
      expect(
        games.some((game) => game.id === gameId),
        gameId,
      ).toBe(true);
      const sectionIds = getGameSections(gameId).map((section) => section.id);
      for (const sectionId of Object.keys(bySection)) {
        expect(sectionIds, `${gameId} / ${sectionId}`).toContain(sectionId);
      }
    }
  });

  it("los registros y paneles de mapas solo reciben fichas de mapas con archivos", () => {
    for (const [gameId, bySection] of Object.entries(sectionPresentations)) {
      for (const [sectionId, presentation] of Object.entries(bySection)) {
        if (
          presentation !== "chapter-register" &&
          presentation !== "chamber-panel"
        )
          continue;
        // Los mapas son el apartado «maps» y la categoría «maps»
        expect(sectionId, `${gameId}`).toBe("maps");
        const entries = getSectionEntries(gameId, "maps").map(
          ({ entry }) => entry,
        );
        expect(entries.length, `${gameId} / ${sectionId}`).toBeGreaterThan(0);
        for (const entry of entries) {
          expect(entry.category, entry.id).toBe("maps");
          if (entry.category === "maps") {
            expect(entry.details.mapFiles.length, entry.id).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
