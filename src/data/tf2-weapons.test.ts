import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { entries } from "./entries";
import { tf2Weapons } from "./tf2-weapons";

const has = (path: string) => existsSync(`public/models/tf2/${path}.glb`);

describe("tf2 weapons", () => {
  it("has every model of every weapon and variant", () => {
    for (const [id, weapon] of Object.entries(tf2Weapons)) {
      expect(has(`weapons/${weapon.model}`), id).toBe(true);
      expect(has(`arms/${weapon.arms}`), id).toBe(true);
      if (weapon.gold) expect(has(`weapons/${weapon.gold}`), id).toBe(true);
      if (weapon.festive)
        expect(has(`festive/${weapon.festive}`), id).toBe(true);
      for (const [, head] of weapon.bots ?? [])
        expect(has(`heads/${head}`), id).toBe(true);
    }
  });

  it("belongs to entries that show up with their Team Fortress 2 image", () => {
    const images = JSON.stringify(entries);
    for (const id of Object.keys(tf2Weapons))
      expect(images).toContain(`/${id}-team-fortress-2.webp`);
  });
});
