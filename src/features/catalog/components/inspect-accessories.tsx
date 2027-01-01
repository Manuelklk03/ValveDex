import { useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { Matrix4, SkinnedMesh, type Group, type Object3D } from "three";
import { cs2Mounts } from "@/data/cs2-mounts";
import { Decal, Keychain, Part, type Sticker } from "./weapon-parts";

export type Accessories = {
  weapon: string;
  stattrak: boolean;
  nametag: string;
  keychain?: string;
  stickers: Sticker[];
  // Las pinturas van en la malla antigua, que tiene sus propios puntos
  legacy: boolean;
};

// El hueso del arma del que el juego cuelga las piezas, con la inversa de su reposo
function weaponBone(model: Object3D) {
  let found: { bone: Object3D; bind: Matrix4 } | undefined;
  model.traverse((node) => {
    if (found || !(node instanceof SkinnedMesh)) return;
    const { bones, boneInverses } = node.skeleton;
    const index = bones.findLastIndex((bone) => bone.name === "weapon_offset");
    if (index >= 0)
      found = {
        bone: bones[index],
        bind: boneInverses[index].clone().multiply(node.bindMatrix),
      };
  });
  return found;
}

// La pegatina sigue al hueso que mueve el trozo de arma donde se pegó (cargador, cerrojo…)
function Stuck({ model, sticker }: { model: Object3D; sticker: Sticker }) {
  const group = useRef<Group>(null);
  const anchor = useMemo(() => {
    let found: { bone: Object3D; bind: Matrix4 } | undefined;
    model.traverse((node) => {
      if (!(node instanceof SkinnedMesh)) return;
      if (node.geometry !== sticker.mesh.geometry) return;
      const { skinIndex, skinWeight } = node.geometry.attributes;
      let best = 0;
      for (let i = 1; i < 4; i++)
        if (
          skinWeight.getComponent(sticker.vertex, i) >
          skinWeight.getComponent(sticker.vertex, best)
        )
          best = i;
      const index = skinIndex.getComponent(sticker.vertex, best);
      found = {
        bone: node.skeleton.bones[index],
        bind: node.skeleton.boneInverses[index]
          .clone()
          .multiply(node.bindMatrix),
      };
    });
    return found;
  }, [model, sticker]);

  useFrame(() => {
    if (!group.current || !anchor) return;
    anchor.bone.updateWorldMatrix(true, false);
    group.current.matrix.multiplyMatrices(anchor.bone.matrixWorld, anchor.bind);
    group.current.matrixWorldNeedsUpdate = true;
  });

  return anchor ? (
    <group ref={group} matrixAutoUpdate={false}>
      <Decal sticker={sticker} />
    </group>
  ) : null;
}

// Pegatinas, StatTrak, etiqueta y llavero siguiendo al arma durante la inspección
export function InspectAccessories({
  model,
  weapon,
  stattrak,
  nametag,
  keychain,
  stickers,
  legacy,
}: Accessories & { model: Object3D }) {
  const group = useRef<Group>(null);
  const anchor = useMemo(() => weaponBone(model), [model]);
  const at = (name: string) =>
    cs2Mounts[weapon]?.[legacy ? `${name}_legacy` : name];
  const counter = at("stattrak");
  const plate = at("nametag");
  const hang = at("keychain");

  useFrame(() => {
    if (!group.current || !anchor) return;
    anchor.bone.updateWorldMatrix(true, false);
    group.current.matrix.multiplyMatrices(anchor.bone.matrixWorld, anchor.bind);
    group.current.matrixWorldNeedsUpdate = true;
  });

  return (
    <>
      {stickers.map((sticker, index) => (
        <Suspense key={index} fallback={null}>
          <Stuck model={model} sticker={sticker} />
        </Suspense>
      ))}
      <group ref={group} matrixAutoUpdate={false}>
        <Suspense fallback={null}>
          {stattrak && counter && (
            <Part kind="stattrak2" matrix={counter} text="001337" />
          )}
          {nametag && plate && (
            <Part kind="nametag2" matrix={plate} text={nametag} />
          )}
          {keychain && hang && (
            <group position={[hang[12], hang[13], hang[14]]} scale={0.7}>
              <Keychain src={keychain} at={[0, 0, 0]} />
            </group>
          )}
        </Suspense>
      </group>
    </>
  );
}
