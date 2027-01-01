import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  armedActions,
  goldsrcActions,
  sceneActions,
} from "@/data/goldsrc-actions";
import { cs2Actions } from "@/data/cs2-actions";
import { npcActions } from "@/data/npc-actions";
import { tf2Actions } from "@/data/tf2-actions";
import { entries } from "@/data/entries";
import { getActions } from "./get-actions";

describe("actions", () => {
  it("has a model, a weapon when armed and an existing entry for each set", () => {
    const sets = [
      ...tf2Actions.map(([model, armed]) => [`tf2-${model}`, armed] as const),
      ...[...npcActions, ...cs2Actions].map(
        ([id, , armed, , file]) => [file ?? id, armed] as const,
      ),
      ...goldsrcActions.map(([id]) => [id, false] as const),
      ...armedActions.map(([, , file]) => [file, true] as const),
      ...sceneActions.map(([, , file]) => [file, false] as const),
    ];
    for (const [file, armed] of sets) {
      expect(existsSync(`public/models/actions/${file}.glb`), file).toBe(true);
      if (armed)
        expect(existsSync(`public/models/actions/${file}-weapon.glb`)).toBe(
          true,
        );
    }
    for (const [id, game] of [...npcActions, ...cs2Actions])
      expect(
        entries.find((e) => e.id === id)?.appearances.map((a) => a.gameId),
        id,
      ).toContain(game);
  });

  it("finds the actions of a mercenary and of an enemy in its sequels", () => {
    expect(getActions("tf-demoman", "team-fortress-2")?.file).toBe("tf2-demo");
    expect(
      getActions("hl2-antlion", "half-life-2-episode-two")?.clips,
    ).toContain("run");
    expect(getActions("hl2-antlion", "portal")).toBeUndefined();
    expect(getActions("zombie", "half-life")?.file).toBe("zombie");
    expect(getActions("portal-character-chell", "portal")?.file).toBe(
      "portal-character-chell-p1",
    );
    expect(getActions("portal-character-chell", "portal-2")?.file).toBe(
      "portal-character-chell",
    );
    expect(getActions("zombie", "half-life-2")).toBeUndefined();
    expect(getActions("tfc-class-heavy", "team-fortress-classic")?.armed).toBe(
      true,
    );
    for (const [id, game] of [...armedActions, ...sceneActions])
      expect(
        entries.find((e) => e.id === id)?.appearances.map((a) => a.gameId),
        id,
      ).toContain(game);
    expect(getActions("walter-bennet", "half-life-blue-shift")).toBeDefined();
    expect(
      getActions("walter-bennet", "half-life-opposing-force"),
    ).toBeUndefined();
    expect(getActions("rosenberg", "half-life-decay")).toBeUndefined();
    for (const [id] of goldsrcActions)
      expect(
        entries.find((e) => e.id === id)?.appearances.map((a) => a.gameId),
        id,
      ).toEqual(
        expect.arrayContaining([
          expect.stringMatching(
            /^half-life(-opposing-force|-blue-shift|-decay)?$/,
          ),
        ]),
      );
  });
});
