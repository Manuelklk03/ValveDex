import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { modelPoses } from "./model-poses";

describe("poses de los modelos", () => {
  it("cada fila llega a una ficha y sus archivos existen", () => {
    for (const [id, , label, original, hd] of modelPoses) {
      const entry = entries.find((item) => item.id === id);
      const poses = entry?.appearances.flatMap((a) => a.images?.poses ?? []);
      expect(
        poses?.some((pose) => pose.label === label),
        `${id} ${label}`,
      ).toBe(true);
      for (const [file] of [original, ...(hd ? [hd] : [])])
        expect(existsSync(`public/images/entries/${file}.webp`), file).toBe(
          true,
        );
    }
  });
});
