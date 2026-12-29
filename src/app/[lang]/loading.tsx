"use client";

import { Skeleton } from "@/components/ui/skeleton";
import styles from "./loading.module.css";
import { useT } from "@/lib/i18n/client";

// Esqueleto de cualquier página mientras llega su contenido: cabecera, título y tres bloques
export default function Loading() {
  const t = useT();
  return (
    <main className={styles["loading-page"]} aria-busy="true">
      <p className={styles["loading-page__sr"]} role="status">
        {t("Cargando…")}
      </p>
      <Skeleton width="12rem" height="0.9rem" />
      <Skeleton width="min(32rem, 80%)" height="3.5rem" />
      <Skeleton width="min(40rem, 90%)" height="1.1rem" />
      <div className={styles["loading-page__grid"]}>
        <Skeleton height="11rem" />
        <Skeleton height="11rem" />
        <Skeleton height="11rem" />
      </div>
    </main>
  );
}
