import { describe, expect, it } from "vitest";
import { getPersonArea } from "./get-person-area";
import { getValvePeople } from "./get-valve-people";

describe("getPersonArea", () => {
  it("clasifica el cargo por su primera regla", () => {
    expect(
      getPersonArea({ role: "Guionista y evangelista de realidad virtual" }),
    ).toBe("writing");
    expect(getPersonArea({ role: "Programador y director de Portal 2" })).toBe(
      "engineering",
    );
    expect(
      getPersonArea({ role: "Diseñadora de niveles y líder de proyecto" }),
    ).toBe("design");
    expect(getPersonArea({ role: "Compositor y diseñador de sonido" })).toBe(
      "sound",
    );
    expect(getPersonArea({ role: "Cofundador y presidente" })).toBe(
      "direction",
    );
  });

  it("todas las personas caen en un área", () => {
    for (const person of getValvePeople()) {
      expect(getPersonArea(person), person.id).toBeTruthy();
    }
  });

  it("cada persona queda en su área esperada", () => {
    const expected: Record<string, string> = {
      "gabe-newell": "direction",
      "mike-harrington": "direction",
      "erik-johnson": "direction",
      "doug-lombardi": "direction",
      "marc-laidlaw": "writing",
      "chet-faliszek": "writing",
      "erik-wolpaw": "writing",
      "robin-walker": "design",
      "kim-swift": "design",
      "ken-birdwell": "design",
      icefrog: "design",
      "greg-coomer": "design",
      "minh-le": "design",
      "kelly-bailey": "sound",
      "mike-morasky": "sound",
      "jeep-barnett": "engineering",
      "michael-abrash": "engineering",
    };
    const people = getValvePeople();

    expect(people.map((p) => p.id).sort()).toEqual(
      Object.keys(expected).sort(),
    );
    for (const person of people) {
      expect(getPersonArea(person), person.id).toBe(expected[person.id]);
    }
  });
});
