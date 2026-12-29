"use client";

import styles from "./back-to-top.module.css";
import { useT } from "@/lib/i18n/client";

// Botón del pie para volver arriba con un desplazamiento suave (instantáneo con movimiento reducido)
export function BackToTop() {
  const t = useT();
  return (
    <button
      type="button"
      className={styles["back-to-top"]}
      onClick={() => {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
    >
      <span className={styles["back-to-top__arrow"]} aria-hidden="true">
        ↑
      </span>
      {t("Volver arriba")}
    </button>
  );
}
