import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tf2Warpaints } from "./tf2-warpaints";

describe("pinturas de guerra de TF2", () => {
  it("cada pintura tiene sus cinco estados de desgaste", () => {
    const missing = Object.entries(tf2Warpaints).flatMap(
      ([model, { paints }]) =>
        paints.flatMap(([id]) =>
          [1, 2, 3, 4, 5]
            .map(
              (wear) =>
                `public/models/tf2/warpaints/${model}-${id}-${wear}.webp`,
            )
            .filter((path) => !existsSync(path)),
        ),
    );
    expect(missing).toEqual([]);
  });
});
