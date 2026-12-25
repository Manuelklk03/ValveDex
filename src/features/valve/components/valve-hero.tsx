import type { ReactNode } from "react";
import { ValveNav } from "./valve-nav";
import styles from "./valve-hero.module.css";

type ValveHeroProps = {
  breadcrumb: ReactNode;
  eyebrow: string;
  title: string;
  intro: string;
  // Foto, ficha o imagen que acompaña al texto a la derecha
  media?: ReactNode;
  // La imagen ocupa media cabecera (fotos de producto)
  wide?: boolean;
};

// Cabecera a sangre de las páginas de Valve: rejilla técnica, título grande, su imagen si la hay y las salas
export function ValveHero({
  breadcrumb,
  eyebrow,
  title,
  intro,
  media,
  wide,
}: ValveHeroProps) {
  return (
    <header className={styles["valve-hero"]}>
      <span className={styles["valve-hero__mark"]} aria-hidden="true">
        {title}
      </span>
      <div
        className={
          media
            ? `${styles["valve-hero__inner"]} ${wide ? styles["valve-hero__inner--wide"] : ""}`
            : `${styles["valve-hero__inner"]} ${styles["valve-hero__inner--single"]}`
        }
      >
        <div className={styles["valve-hero__text"]}>
          <div>{breadcrumb}</div>
          <p className={styles["valve-hero__eyebrow"]}>{eyebrow}</p>
          <h1 className={styles["valve-hero__title"]}>{title}</h1>
          <p className={styles["valve-hero__intro"]}>{intro}</p>
        </div>
        {media && <div className={styles["valve-hero__media"]}>{media}</div>}
      </div>
      <ValveNav />
    </header>
  );
}
