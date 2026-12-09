import { describe, expect, it } from "vitest";
import { milestoneKinds } from "@/data/milestone-kinds";
import { universePalettes } from "@/data/universe-palettes";
import { getMilestoneKind } from "./get-milestone-kind";
import { getValveMilestones } from "./get-valve-milestones";

describe("tipos de hito", () => {
  it("cada hito tiene su tipo y no sobra ninguno", () => {
    const ids = getValveMilestones()
      .map((m) => m.id)
      .sort();
    expect(Object.keys(milestoneKinds).sort()).toEqual(ids);
  });

  it("la saga de un juego tiene paleta", () => {
    for (const [id, entry] of Object.entries(milestoneKinds)) {
      if (entry.universeId) {
        expect(universePalettes[entry.universeId], id).toBeDefined();
      }
    }
  });

  it("un juego de saga usa el acento de su saga y el resto, el de su tipo", () => {
    expect(getMilestoneKind("counter-strike-2").color).toBe(
      universePalettes["counter-strike"].accent,
    );
    expect(getMilestoneKind("valve-index").kind).toBe("hardware");
  });
});
