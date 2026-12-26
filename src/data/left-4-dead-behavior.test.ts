import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { left4DeadBehaviorIds } from "./left-4-dead-behavior";

describe("comportamiento de los infectados", () => {
  it("cada id es un enemigo existente, con fuente y sin fuentes repetidas", () => {
    for (const id of left4DeadBehaviorIds) {
      const entry = entries.find((e) => e.id === id);
      expect(entry?.category, id).toBe("enemies");
      const urls = entry?.sources.map((s) => s.url) ?? [];
      expect(
        urls.some((url) => url.includes("wikipedia.org")),
        id,
      ).toBe(true);
      expect(new Set(urls).size, id).toBe(urls.length);
    }
  });
});
