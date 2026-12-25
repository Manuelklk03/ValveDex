import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ammoBoxes, weaponAmmo, weaponAmmoAlso } from "./ammo";
import { entries } from "./entries";

describe("munición", () => {
  it("cada caja tiene su imagen", () => {
    for (const { image } of Object.values(ammoBoxes)) {
      expect(existsSync(`public${image.src}`), image.src).toBe(true);
    }
  });

  it("solo se asigna a fichas de armas que existen", () => {
    const weapons = new Set(
      entries.filter((e) => e.category === "weapons").map((e) => e.id),
    );
    for (const id of Object.keys({ ...weaponAmmo, ...weaponAmmoAlso })) {
      expect(weapons.has(id), id).toBe(true);
    }
  });
});
