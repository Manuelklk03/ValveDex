import { describe, expect, it } from "vitest";
import { engineNotes } from "./engine-notes";
import { universeStages } from "./universe-stages";

describe("engine-notes", () => {
  it("cada etapa tiene su nota de motor, con texto y fuentes https", () => {
    for (const stage of universeStages) {
      const note = engineNotes[stage.name];
      expect(note, `falta la nota de ${stage.name}`).toBeDefined();
      expect(note.text.length).toBeGreaterThan(0);
      expect(note.sources.length).toBeGreaterThan(0);
      for (const source of note.sources) {
        expect(source.url.startsWith("https://")).toBe(true);
      }
    }
  });
});
