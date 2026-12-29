"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { MediaAsset } from "@/domain/media-asset";
import { ViewerHelp } from "@/components/ui/viewer-help";
import styles from "./image-compare.module.css";
import { useT } from "@/lib/i18n/client";

// Three.js solo se descarga cuando alguien pulsa «Ver en 3D»
const ModelCompare = dynamic(() => import("./model-compare"), {
  ssr: false,
  loading: () => <Loading />,
});

function Loading() {
  const t = useT();
  return (
    <div
      className={`${styles["image-compare__frame"]} ${styles["image-compare__frame--3d"]}`}
    >
      <p className={styles["image-compare__loading"]}>
        {t("Cargando el modelo…")}
      </p>
    </div>
  );
}

// El marco mide como máximo 32rem (image-compare.module.css)
const IMAGE_SIZES = "(max-width: 32rem) 100vw, 32rem";

type ImageCompareProps = {
  before: MediaAsset;
  // Sin «after» no hay cortina: una sola imagen (y su modelo 3D, si lo tiene)
  after?: MediaAsset;
  beforeLabel: string;
  afterLabel?: string;
  models?: { original: string; hd?: string };
  // Pasa solo al visor 3D (la ficha como mundo): las capturas quedan a un botón
  start3d?: boolean;
};

export function ImageCompare({
  before,
  after,
  beforeLabel,
  afterLabel,
  models,
  start3d = false,
}: ImageCompareProps) {
  const t = useT();
  const [position, setPosition] = useState(50);
  const [is3d, setIs3d] = useState(false);
  // Si ya se ha elegido con el botón, el 3D no se abre solo
  const [chosen, setChosen] = useState(false);

  // El 3D se abre cuando la página ya está quieta: Three.js no compite con la carga de la ficha
  useEffect(() => {
    if (!start3d || chosen) return;
    if ("requestIdleCallback" in window) {
      const idle = window.requestIdleCallback(() => setIs3d(true), {
        timeout: 3000,
      });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = setTimeout(() => setIs3d(true), 1500);
    return () => clearTimeout(timer);
  }, [start3d, chosen]);

  return (
    <div className={styles["image-compare"]}>
      {models && (
        <button
          type="button"
          className={styles["image-compare__toggle"]}
          aria-pressed={is3d}
          onClick={() => {
            setChosen(true);
            setIs3d(!is3d);
          }}
        >
          {is3d ? t("Ver capturas") : t("Ver en 3D")}
        </button>
      )}

      {models && is3d ? (
        <>
          <ModelCompare
            before={models.original}
            after={models.hd}
            position={after && models.hd ? position : 100}
            label={t(
              "Modelo 3D: {name}. Arrastra o usa las flechas para girarlo",
              {
                name: after
                  ? t("{a} y {b}", {
                      a: t(beforeLabel),
                      b: t(afterLabel ?? ""),
                    })
                  : t(beforeLabel),
              },
            )}
          />
          <ViewerHelp />
        </>
      ) : (
        <div className={styles["image-compare__frame"]}>
          <Image
            src={before.src}
            alt={t(before.alt)}
            width={before.width}
            height={before.height}
            // Calidad 100 (permitida en next.config.ts): a 75 las capturas se emborronan; sizes evita bajar el original entero en móvil
            quality={100}
            sizes={IMAGE_SIZES}
            className={styles["image-compare__image"]}
            // Las capturas no tienen fondo: sin este recorte, el original asomaría por las zonas transparentes del HD
            style={
              after
                ? { clipPath: `inset(0 ${100 - position}% 0 0)` }
                : undefined
            }
          />
          {after && (
            <>
              <Image
                src={after.src}
                alt={t(after.alt)}
                width={after.width}
                height={after.height}
                quality={100}
                sizes={IMAGE_SIZES}
                className={`${styles["image-compare__image"]} ${styles["image-compare__image--after"]}`}
                style={{ clipPath: `inset(0 0 0 ${position}%)` }}
              />
              <span
                className={styles["image-compare__divider"]}
                style={{ left: `${position}%` }}
                aria-hidden="true"
              />
            </>
          )}
        </div>
      )}

      {/* Cada etiqueta va en el extremo hacia el que hay que llevar el control para ver esa versión entera */}
      {/* Con un solo modelo en 3D no hay dos versiones que comparar (is3d puede ser cierto sin modelos) */}
      {after && !(is3d && models && !models.hd) && (
        <label className={styles["image-compare__control"]}>
          <span className={styles["image-compare__title"]} aria-hidden="true">
            {t("Comparar versiones")}
          </span>
          <span>{t(afterLabel ?? "")}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(event) => setPosition(Number(event.target.value))}
            className={styles["image-compare__range"]}
            aria-label={t("Comparar {a} y {b}", {
              a: t(beforeLabel),
              b: t(afterLabel ?? ""),
            })}
          />
          <span>{t(beforeLabel)}</span>
        </label>
      )}
    </div>
  );
}
