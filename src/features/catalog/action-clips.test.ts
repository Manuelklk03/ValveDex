import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { npcActions } from "@/data/npc-actions";

// Las rotaciones de cada clip de un .glb, para comparar unas animaciones con otras
function rotations(file: string) {
  const data = readFileSync(`public/models/actions/${file}.glb`);
  const jsonEnd = 20 + data.readUInt32LE(12);
  const json = JSON.parse(data.subarray(20, jsonEnd).toString());
  const bin = data.subarray(jsonEnd + 8);
  type Channel = { sampler: number; target: { path: string } };
  type Animation = {
    name: string;
    channels: Channel[];
    samplers: { output: number }[];
  };
  return new Map<string, string>(
    (json.animations as Animation[]).map((clip) => [
      clip.name,
      clip.channels
        .filter((channel) => channel.target.path === "rotation")
        .map((channel) => {
          const accessor =
            json.accessors[clip.samplers[channel.sampler].output];
          const view = json.bufferViews[accessor.bufferView];
          return bin
            .subarray(view.byteOffset, view.byteOffset + view.byteLength)
            .toString("base64");
        })
        .join(),
    ]),
  );
}

describe("action clips", () => {
  it("shoots with a different animation than the idle one in Source", () => {
    const sides = npcActions.filter(([, game]) =>
      game.startsWith("counter-strike"),
    );
    expect(sides.length).toBeGreaterThan(0);
    for (const [id] of sides) {
      const clips = rotations(id);
      expect(clips.get("attack"), id).not.toBe(clips.get("idle"));
    }
  });
});
