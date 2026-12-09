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
});
