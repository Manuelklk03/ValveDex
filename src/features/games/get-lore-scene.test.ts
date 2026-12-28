import { describe, expect, it } from "vitest";
import { gameLore } from "@/data/game-lore";
import { getLoreScene } from "./get-lore-scene";

describe("getLoreScene", () => {
  it("cada escena escrita en el lore tiene imagen", () => {
    const missing = gameLore.flatMap(({ gameId, paragraphs }) =>
      paragraphs
        .filter((p) => p.scene && !getLoreScene(p.scene, gameId))
        .map((p) => `${gameId}:${p.scene}`),
    );
    expect(missing).toEqual([]);
  });
});
