import {
  AnimationClip,
  Box3,
  Mesh,
  NumberKeyframeTrack,
  type Object3D,
  Vector3,
} from "three";

// La caja que abarca todas las poses. La de three.js suma los desplazamientos de un objetivo tras otro y sale enorme
const boxes = new WeakMap<Mesh["geometry"], Box3>();

export function morphBox({ geometry }: Mesh): Box3 {
  // Recorrer todas las poses cuesta: se hace una vez por geometría
  let box = boxes.get(geometry);
  if (!box) boxes.set(geometry, (box = measure(geometry)));
  return box.clone();
}

function measure(geometry: Mesh["geometry"]): Box3 {
  const base = geometry.attributes.position;
  const box = new Box3();
  const point = new Vector3();
  const delta = new Vector3();
  for (const target of geometry.morphAttributes.position ?? [])
    for (let i = 0; i < base.count; i++) {
      point.fromBufferAttribute(base, i);
      delta.fromBufferAttribute(target, i);
      if (!geometry.morphTargetsRelative) point.set(0, 0, 0);
      box.expandByPoint(point.add(delta));
    }
  return box.isEmpty() ? box.setFromPoints([point]) : box;
}

type BakedClip = {
  // Matriz del arma en la mano en cada fotograma, por columnas
  attach?: number[][];
  start: number;
  count: number;
  loop: boolean;
  seconds: number;
};

// Dónde está la mano en la pose que se ve ahora (el arma se coloca ahí), si el modelo la guarda
export function heldMatrix(root: Object3D): number[] | undefined {
  let clips: Record<string, BakedClip> | undefined;
  let weights: number[] | undefined;
  root.traverse((node) => {
    clips ??= node.userData.clips as Record<string, BakedClip> | undefined;
    if (node instanceof Mesh) weights ??= node.morphTargetInfluences;
  });
  if (!clips || !weights) return;
  const pose = weights.indexOf(Math.max(...weights));
  const clip = Object.values(clips).find(
    ({ start, count }) => pose >= start && pose < start + count,
  );
  return clip?.attach?.[pose - clip.start];
}

// Los modelos de GoldSrc guardan cada pose como objetivo de morfado y la lista de clips en los datos del nodo
export function morphClips(root: Object3D): AnimationClip[] {
  let clips: Record<string, BakedClip> | undefined;
  const meshes: Mesh[] = [];
  root.traverse((node) => {
    clips ??= node.userData.clips as Record<string, BakedClip> | undefined;
    if (node instanceof Mesh && node.morphTargetInfluences) meshes.push(node);
  });
  return Object.entries(clips ?? {}).map(
    ([name, { start, count, loop, seconds }]) => {
      // En bucle, el último fotograma vuelve al primero
      const keys = loop ? count + 1 : count;
      const times = Array.from(
        { length: keys },
        (_, k) => (seconds * k) / Math.max(1, keys - 1),
      );
      const tracks = meshes.map((mesh) => {
        const total = mesh.morphTargetInfluences!.length;
        const values = new Array<number>(keys * total).fill(0);
        for (let k = 0; k < keys; k++)
          values[k * total + start + (k % count)] = 1;
        return new NumberKeyframeTrack(
          `${mesh.uuid}.morphTargetInfluences`,
          times,
          values,
        );
      });
      return new AnimationClip(name, seconds, tracks);
    },
  );
}
