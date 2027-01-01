import { BoxGeometry, Float32BufferAttribute, Group, Mesh } from "three";
import { describe, expect, it } from "vitest";
import { heldMatrix, morphClips } from "./morph-clips";

describe("morph clips", () => {
  it("lights one baked pose at a time and closes the loop", () => {
    const geometry = new BoxGeometry();
    geometry.morphAttributes.position = [0, 1, 2].map(
      () => new Float32BufferAttribute(new Float32Array(72), 3),
    );
    const group = new Group();
    group.userData.clips = {
      run: { start: 1, count: 2, loop: true, seconds: 1 },
    };
    group.add(new Mesh(geometry));
    const [clip] = morphClips(group);
    expect(clip.name).toBe("run");
    expect([...clip.tracks[0].times]).toEqual([0, 0.5, 1]);
    expect([...clip.tracks[0].values]).toEqual([0, 1, 0, 0, 0, 1, 0, 1, 0]);
  });
});

describe("held weapon", () => {
  it("takes the hand matrix of the pose on screen", () => {
    const geometry = new BoxGeometry();
    geometry.morphAttributes.position = [0, 1].map(
      () => new Float32BufferAttribute(new Float32Array(72), 3),
    );
    const group = new Group();
    group.userData.clips = {
      run: { start: 0, count: 2, loop: true, seconds: 1, attach: [[1], [2]] },
    };
    const mesh = new Mesh(geometry);
    group.add(mesh);
    mesh.morphTargetInfluences![1] = 1;
    expect(heldMatrix(group)).toEqual([2]);
  });
});
