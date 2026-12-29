"use client";

import Link from "@/components/ui/link";
import styles from "./not-found.module.css";
import { useT } from "@/lib/i18n/client";

export default function NotFound() {
  const t = useT();
  return (
    <main className={styles["not-found-page"]}>
      <div className={styles["not-found-page__content"]}>
        <p className={styles["not-found-page__code"]}>Error 404</p>
        <h1 className={styles["not-found-page__title"]}>
          {t("Página no encontrada")}
        </h1>
        <p className={styles["not-found-page__text"]}>
          {t(
            "Lo que buscas no existe o todavía no forma parte de ValveDex. Puede que el universo, el juego o la ficha lleguen más adelante.",
          )}
        </p>
        <nav
          aria-label={t("Volver a la navegación")}
          className={styles["not-found-page__actions"]}
        >
          <Link
            href="/"
            className={`${styles["not-found-page__link"]} ${styles["not-found-page__link--primary"]}`}
          >
            {t("Ir al inicio")}
          </Link>
          <Link href="/universos" className={styles["not-found-page__link"]}>
            {t("Ver universos")}
          </Link>
        </nav>
      </div>
      {/* Cifra decorativa: el código ya se lee en el texto */}
      <p className={styles["not-found-page__number"]} aria-hidden="true">
        404
      </p>
    </main>
  );
}
