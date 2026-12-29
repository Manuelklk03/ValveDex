import type { ReactNode } from "react";
import { ValveWheel } from "@/components/ui/valve-wheel";
import { getT } from "@/lib/i18n/server";
import archive from "./archive.module.css";
import styles from "./valve-hero.module.css";
import { ValveNav } from "./valve-nav";

type ValveHeroProps = {
  breadcrumb: ReactNode;
  eyebrow: string;
  title: string;
  intro: string;
  // Foto, ficha o imagen que acompaña al texto a la derecha, clipada a la hoja
  media?: ReactNode;
  // La imagen ocupa media cabecera (fotos de producto)
  wide?: boolean;
};

// Portada de cada expediente de Valve: las pestañas de las carpetas y la primera hoja, con membrete y sello
export async function ValveHero({
  breadcrumb,
  eyebrow,
  title,
  intro,
  media,
  wide,
}: ValveHeroProps) {
  const t = await getT();

  return (
    <header className={styles["valve-hero"]}>
      <ValveNav />
      <div
        className={`${archive.archive__sheet} ${styles["valve-hero__sheet"]}`}
      >
        <p className={styles["valve-hero__letterhead"]}>
          <span className={styles["valve-hero__brand"]}>
            <ValveWheel className={styles["valve-hero__wheel"]} />
            <strong>VALVE</strong> Corporation
          </span>
          <span>{t("Archivo · Bellevue, Washington")}</span>
        </p>
        <ValveWheel className={styles["valve-hero__watermark"]} />
        <div
          className={[
            styles["valve-hero__inner"],
            media && styles["valve-hero__inner--media"],
            wide && styles["valve-hero__inner--wide"],
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div className={styles["valve-hero__text"]}>
            <div>{breadcrumb}</div>
            <p className={styles["valve-hero__eyebrow"]}>{t(eyebrow)}</p>
            <h1 className={styles["valve-hero__title"]}>{t(title)}</h1>
            <p className={styles["valve-hero__intro"]}>{t(intro)}</p>
          </div>
          {media && <div className={styles["valve-hero__media"]}>{media}</div>}
        </div>
        <span className={styles["valve-hero__stamp"]} aria-hidden="true">
          <ValveWheel />
          {t("Valve · Archivado")}
        </span>
      </div>
    </header>
  );
}
