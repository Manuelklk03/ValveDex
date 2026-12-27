import { describe, expect, it } from "vitest";
import { entries } from "@/data/entries";

const image = (id: string, gameId: string) =>
  entries.find((e) => e.id === id)?.appearances.find((a) => a.gameId === gameId)
    ?.images?.original?.src;

describe("imágenes heredadas en los episodios", () => {
  it("hereda la de Half-Life 2 solo cuando el episodio usa el mismo modelo", () => {
    expect(image("hl2-barnacle", "half-life-2-episode-one")).toContain(
      "half-life-2.webp",
    );
    expect(image("hl2-barnacle", "half-life-2-episode-two")).toBeUndefined();
    expect(image("hl2-stalker", "half-life-2-episode-one")).toBeUndefined();
  });
});
