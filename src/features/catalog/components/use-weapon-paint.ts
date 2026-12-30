import { useTexture } from "@react-three/drei";
import { useEffect, useRef } from "react";
import {
  CanvasTexture,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Object3D,
  type Texture,
} from "three";

// Cuánta pintura ha perdido la skin: mapa del arma (public/models/skins/wear) y parte que se salta, de 0 a 1
export type Wear = { mask: string; amount: number };

const BLANK = "/models/skins/blank.webp";

function pixels(image: CanvasImageSource, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, width, height);
  return { canvas, context, data: context.getImageData(0, 0, width, height) };
}

// Donde el mapa queda por debajo del desgaste asoma el arma de serie; en el borde, la pintura se oscurece
function worn(skin: Texture, stock: Texture, mask: Texture, amount: number) {
  const { width, height } = skin.image as HTMLImageElement;
  const paint = pixels(skin.image as HTMLImageElement, width, height);
  const base = pixels(stock.image as ImageBitmap, width, height).data.data;
  const map = pixels(mask.image as HTMLImageElement, width, height).data.data;
  const out = paint.data.data;
  const limit = amount * 256;
  for (let i = 0; i < out.length; i += 4) {
    const edge = map[i] - limit;
    if (edge >= 14) continue;
    for (let c = 0; c < 3; c++)
      out[i + c] = edge < 0 ? base[i + c] : out[i + c] * 0.7;
  }
  paint.context.putImageData(paint.data, 0, 0);
  const texture = new CanvasTexture(paint.canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  return texture;
}

// Pone la textura de una skin en el material del arma que se pinta; sin skin, deja la de serie. `material` acaba en *
// para pintar todos los que empiezan así (los guantes traen uno por mano).
// `model` debe traer materiales propios (copiados), no los de la caché
export function useWeaponPaint(
  model: Object3D,
  material: string,
  skin?: string,
  wear?: Wear,
) {
  const paint = useTexture(skin ?? BLANK, (loaded) => {
    loaded.colorSpace = SRGBColorSpace;
    loaded.flipY = false;
  });
  const mask = useTexture(wear?.mask ?? BLANK);
  const amount = wear?.amount;
  const original = useRef(new Map<MeshStandardMaterial, Texture | null>());

  useEffect(() => {
    // Materiales tocados y la textura de desgaste que se les haya hecho
    const touched: [MeshStandardMaterial, Texture?][] = [];
    const stocks = original.current;
    model.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const target = node.material as MeshStandardMaterial;
      const wanted = material.endsWith("*")
        ? target.name.startsWith(material.slice(0, -1))
        : target.name === material;
      if (!wanted) return;
      if (!original.current.has(target))
        original.current.set(target, target.map);
      const stock = original.current.get(target) ?? null;
      let map = stock;
      let made: Texture | undefined;
      if (skin && amount && stock) {
        map = made = worn(paint, stock, mask, amount);
      } else if (skin) map = paint;
      // Los guantes reparten las dos manos en coordenadas negativas y positivas: la textura tiene que repetirse
      if (map && (material.endsWith("*") || map !== stock)) {
        map.wrapS = map.wrapT = RepeatWrapping;
        map.needsUpdate = true;
      }
      target.map = map;
      target.needsUpdate = true;
      touched.push([target, made]);
    });
    return () =>
      touched.forEach(([target, made]) => {
        // Siempre vuelve a la de serie: el siguiente efecto puede pintar otro material y no pasar por este
        target.map = stocks.get(target) ?? null;
        target.needsUpdate = true;
        made?.dispose();
      });
  }, [model, material, skin, paint, mask, amount]);
}

// Counter-Strike 2 trae dos mallas: la nueva de serie y la antigua («legacy»), que es la que llevan las skins. La que
// no toca pasa a otra capa: ni se ve ni la alcanza el ratón. En los demás modelos no hace nada
export function useLegacyMesh(model: Object3D, skin?: string) {
  useEffect(() => {
    const meshes: Mesh[] = [];
    model.traverse((node) => {
      if (node instanceof Mesh) meshes.push(node);
    });
    const old = (mesh: Mesh) =>
      (mesh.material as MeshStandardMaterial).name.startsWith("legacy");
    if (meshes.some(old))
      meshes.forEach((mesh) =>
        mesh.layers.set(old(mesh) === Boolean(skin) ? 0 : 1),
      );
  }, [model, skin]);
}
