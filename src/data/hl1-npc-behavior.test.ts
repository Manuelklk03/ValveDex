import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { hl1NpcBehaviorIds } from "./hl1-npc-behavior";

describe("comportamiento de los NPC de Half-Life", () => {
  it("cada id es un enemigo o personaje existente con su fuente del SDK", () => {
    for (const id of hl1NpcBehaviorIds) {
      const entry = entries.find((e) => e.id === id);
      expect(entry, id).toBeDefined();
      expect(["enemies", "characters"]).toContain(entry?.category);
      const sdk = entry?.sources.filter((s) =>
        s.url.startsWith(
          "https://github.com/ValveSoftware/halflife/blob/master/dlls/",
        ),
      );
      expect(sdk?.length, id).toBeGreaterThan(0);
      expect(new Set(entry?.notes).size, id).toBe(entry?.notes?.length);
    }
  });
});
