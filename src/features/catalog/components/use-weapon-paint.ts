import { useTexture } from "@react-three/drei";
import { useEffect, useRef } from "react";
import {
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  type Object3D,
  type Texture,
} from "three";

// Pone la textura de una skin en el material del arma que se pinta; sin skin, deja la de serie.
// `model` debe traer materiales propios (copiados), no los de la caché
export function useWeaponPaint(
  model: Object3D,
  material: string,
  skin?: string,
) {
  const paint = useTexture(skin ?? "/models/skins/blank.webp", (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.flipY = false;
  });
  const original = useRef(new Map<MeshStandardMaterial, Texture | null>());

  useEffect(() => {
    model.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const target = node.material as MeshStandardMaterial;
      if (target.name !== material) return;
      if (!original.current.has(target))
        original.current.set(target, target.map);
      target.map = skin ? paint : (original.current.get(target) ?? null);
      target.needsUpdate = true;
    });
  }, [model, material, skin, paint]);
}
