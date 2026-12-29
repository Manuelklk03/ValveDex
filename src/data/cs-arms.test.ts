import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { csDefaultGloves, csGloves, csSleeves } from "./cs-arms";
import { csModels } from "./cs-skins";

const model = (path: string) => `public/models/inspect/${path}.glb`;

describe("inspect models", () => {
  it("has one animated model for every weapon with skins", () => {
    for (const weapon of Object.keys(csModels))
      expect(existsSync(model(weapon)), weapon).toBe(true);
  });

  it("has every sleeve and glove, at least five sleeves per team", () => {
    const arms = [
      ...csSleeves.t,
      ...csSleeves.ct,
      ...csGloves,
      ...Object.values(csDefaultGloves).map((file) => [file]),
    ];
    for (const [file] of arms)
      expect(existsSync(model(`arms/${file}`)), file).toBe(true);
    expect(csSleeves.t.length).toBeGreaterThanOrEqual(5);
    expect(csSleeves.ct.length).toBeGreaterThanOrEqual(5);
  });
});
