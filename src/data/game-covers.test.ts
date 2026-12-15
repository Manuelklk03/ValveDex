import { describe, expect, it } from "vitest";
import { getGameCover } from "./game-covers";

describe("getGameCover", () => {
  it("devuelve la portada de un juego que está en Steam", () => {
    expect(getGameCover("half-life-2")?.src).toBe(
      "/images/covers/half-life-2.webp",
    );
  });

  it("devuelve la carátula de la Wikipedia en Global Offensive", () => {
    expect(getGameCover("counter-strike-global-offensive")?.source.kind).toBe(
      "wiki",
    );
  });

  it("devuelve la composición de Half-Life: Decay", () => {
    expect(getGameCover("half-life-decay")?.src).toBe(
      "/images/covers/half-life-decay.webp",
    );
  });

  it("devuelve undefined para los juegos sin portada", () => {
    expect(getGameCover("half-life-dreamcast")).toBeUndefined();
    expect(getGameCover("juego-inexistente")).toBeUndefined();
  });
});
