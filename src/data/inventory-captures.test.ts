import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { inventoryCaptures } from "./inventory-captures";
import { mapCaptures } from "./map-captures";

describe("imágenes sacadas de los juegos", () => {
  it("cada fila llega a la aparición de una ficha", () => {
    for (const [id, gameId] of [...inventoryCaptures, ...mapCaptures]) {
      const appearance = entries
        .find((entry) => entry.id === id)
        ?.appearances.find((item) => item.gameId === gameId);
      expect(appearance?.images?.original?.src, `${id} ${gameId}`).toBe(
        `/images/entries/${id}-${gameId}.webp`,
      );
    }
  });
});
