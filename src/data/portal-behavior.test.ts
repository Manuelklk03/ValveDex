import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { portalBehaviorIds } from "./portal-behavior";

describe("equipo y comportamiento de Portal", () => {
  it("cada id existe y cita Wikipedia sin repetir fuentes ni notas", () => {
    for (const id of portalBehaviorIds) {
      const entry = entries.find((e) => e.id === id);
      expect(entry, id).toBeDefined();
      expect(
        entry?.sources.some((s) =>
          s.url.startsWith("https://en.wikipedia.org/wiki/"),
        ),
        id,
      ).toBe(true);
      expect(new Set(entry?.notes).size, id).toBe(entry?.notes?.length);
      const urls = entry?.sources.map((s) => s.url) ?? [];
      expect(new Set(urls).size, id).toBe(urls.length);
    }
  });
});
