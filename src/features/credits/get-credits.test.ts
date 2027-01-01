import { describe, expect, it } from "vitest";
import { ammoBoxes } from "@/data/ammo";
import { galleryShots } from "@/data/entry-gallery";
import { decorImages } from "@/data/decor-images";
import { gameCovers } from "@/data/game-covers";
import { valveHardware } from "@/data/valve-hardware";
import { valveMilestones } from "@/data/valve-milestones";
import { valvePeople } from "@/data/valve-people";
import { entries } from "@/data/entries";
import { creditGroups, getImageCredits, getSourceCredits } from "./get-credits";

describe("creditGroups", () => {
  it("todo crédito cae en un apartado de la página", () => {
    const ids = new Set(creditGroups.map((group) => group.id));
    for (const { group } of [...getSourceCredits(), ...getImageCredits()])
      expect(ids.has(group)).toBe(true);
  });
});

describe("getSourceCredits", () => {
  it("no repite ninguna URL", () => {
    const urls = getSourceCredits().map((credit) => credit.source.url);

    expect(new Set(urls).size).toBe(urls.length);
  });

  it("guarda todos los usos de una fuente compartida", () => {
    const gordon = getSourceCredits().find(
      (credit) =>
        credit.source.url === "https://combineoverwiki.net/wiki/Gordon_Freeman",
    );

    // La misma fuente sirve a varias fichas; no depende de cuántas versiones del personaje haya
    expect(gordon?.usedIn).toEqual(
      expect.arrayContaining(["Gordon Freeman", "Gordon, empleado del mes"]),
    );
  });
});

describe("getImageCredits", () => {
  it("incluye las imágenes de las fichas, las decorativas y las portadas", () => {
    // Una imagen compartida por varios juegos de una ficha se acredita una vez
    const imageCount = entries.reduce(
      (total, entry) =>
        total +
        new Set(
          entry.appearances
            .flatMap((appearance) => [
              appearance.images?.original,
              appearance.images?.hd,
              ...(appearance.images?.variants ?? []),
              ...(appearance.images?.poses ?? []).flatMap((pose) => [
                pose.original,
                pose.hd,
              ]),
            ])
            .filter((image) => image !== undefined)
            .map((image) => image.src),
        ).size,
      0,
    );

    const personCount = valvePeople.filter((person) => person.image).length;
    const hardwareCount = valveHardware.filter((item) => item.image).length;
    const milestoneCount = valveMilestones.filter((item) => item.image).length;

    expect(getImageCredits()).toHaveLength(
      imageCount +
        personCount +
        hardwareCount +
        milestoneCount +
        decorImages.length +
        Object.keys(ammoBoxes).length +
        galleryShots.length +
        Object.keys(gameCovers).length,
    );
  });

  it("acredita cada imagen decorativa con su uso, sin repetir imágenes", () => {
    const credits = getImageCredits();
    const srcs = credits.map((credit) => credit.image.src);

    for (const { image, usedIn } of decorImages) {
      expect(credits).toContainEqual({ image, usedIn, group: "valve" });
    }
    expect(credits.every((credit) => credit.usedIn.trim() !== "")).toBe(true);
    expect(new Set(srcs).size).toBe(srcs.length);
  });
});
