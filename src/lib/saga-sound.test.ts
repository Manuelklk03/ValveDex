import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sagaMusic } from "@/data/saga-music";
import { universes } from "@/data/universes";
import { sagaFromTarget } from "./saga-sound";

describe("saga sound", () => {
  it("every saga is a universe and its clip exists", () => {
    for (const [slug, music] of Object.entries(sagaMusic)) {
      expect(universes.map((universe) => universe.slug)).toContain(slug);
      expect(existsSync(`public${music.clip}`)).toBe(true);
    }
  });

  it("reads marks and universe links, not game links", () => {
    expect(sagaFromTarget("portal", "/")).toBe("portal");
    expect(sagaFromTarget(undefined, "/universos/half-life")).toBe("half-life");
    expect(sagaFromTarget(undefined, "/universos/half-life/decay")).toBeNull();
    expect(sagaFromTarget(undefined, "/en/universos/portal")).toBe("portal");
    expect(sagaFromTarget("nope", undefined)).toBeNull();
  });
});
