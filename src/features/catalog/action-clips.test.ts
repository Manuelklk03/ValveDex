import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cs2Actions } from "@/data/cs2-actions";
import { npcActions } from "@/data/npc-actions";

// Las rotaciones de cada clip de un .glb: todas juntas y cuántas poses distintas tiene el muslo
function rotations(file: string) {
  const data = readFileSync(`public/models/actions/${file}.glb`);
  const jsonEnd = 20 + data.readUInt32LE(12);
  const json = JSON.parse(data.subarray(20, jsonEnd).toString());
  const bin = data.subarray(jsonEnd + 8);
  type Channel = { sampler: number; target: { node: number; path: string } };
  type Animation = {
    name: string;
    channels: Channel[];
    samplers: { output: number }[];
  };
  return new Map(
    (json.animations as Animation[]).map((clip) => {
      let all = "";
      let thighPoses = 0;
      for (const { sampler, target } of clip.channels) {
        if (target.path !== "rotation") continue;
        const accessor = json.accessors[clip.samplers[sampler].output];
        const view = json.bufferViews[accessor.bufferView];
        const bytes = bin.subarray(
          view.byteOffset,
          view.byteOffset + view.byteLength,
        );
        all += bytes.toString("base64") + ",";
        if (/leg_upper_L$|L_Thigh$/.test(json.nodes[target.node].name))
          thighPoses = new Set(
            Array.from({ length: accessor.count }, (_, i) =>
              bytes.subarray(i * 16, i * 16 + 16).toString("base64"),
            ),
          ).size;
      }
      return [clip.name, { all, thighPoses }] as const;
    }),
  );
}

describe("action clips", () => {
  it("shoots and runs in Counter-Strike instead of holding the idle pose", () => {
    const sides = [...npcActions, ...cs2Actions].filter(([, game]) =>
      game.startsWith("counter-strike"),
    );
    expect(sides.length).toBeGreaterThan(0);
    for (const [id, , , , file] of sides) {
      const clips = rotations(file ?? id);
      expect(clips.get("attack")?.all, id).not.toBe(clips.get("idle")?.all);
      expect(clips.get("run")?.thighPoses, id).toBeGreaterThan(5);
    }
  });
});
