"use client";

import { useT } from "@/lib/i18n/client";
import styles from "./viewer-help.module.css";

// Cómo se maneja un visor 3D, en una línea: con ratón o con los dedos según el dispositivo
export function ViewerHelp() {
  const t = useT();

  return (
    <p className={styles["viewer-help"]}>
      <span className={styles["viewer-help__mouse"]}>
        {t(
          "Clic izquierdo: girar · Clic derecho: mover · Rueda: acercar · Doble clic: volver",
        )}
      </span>
      <span className={styles["viewer-help__touch"]}>
        {t("Un dedo: girar · Dos dedos: mover y acercar")}
      </span>
    </p>
  );
}
