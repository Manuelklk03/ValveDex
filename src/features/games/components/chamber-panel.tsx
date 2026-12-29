import Link from "@/components/ui/link";
import { getT } from "@/lib/i18n/server";
import styles from "./chamber-panel.module.css";

export type ChamberPanelItem = {
  id: string;
  name: string;
  href: string;
  summary: string;
  mapFiles: string[];
};

type ChamberPanelProps = {
  items: ChamberPanelItem[];
};

// «cámaras de prueba 00 a 07» -> «00–07»; «la fuga» no lleva rango
function getRange(name: string) {
  const match = /(\d{2})\D+(\d{2})/.exec(name);
  return match ? `${match[1]}–${match[2]}` : undefined;
}

// Mapas de Portal como panel de cámaras de Aperture Science: un tramo por panel, con una casilla por archivo de
// mapa. Los datos agrupan las cámaras por tramos y no traen la mecánica de cada una: el panel solo muestra lo que se sabe
export async function ChamberPanel({ items }: ChamberPanelProps) {
  const t = await getT();

  return (
    <ol className={styles["chamber-panel"]}>
      {items.map((item, index) => {
        const range = getRange(item.name);

        return (
          <li key={item.id} className={styles["chamber-panel__item"]}>
            <header className={styles["chamber-panel__header"]}>
              <span className={styles["chamber-panel__tag"]}>
                {t("Tramo {n}", { n: String(index + 1).padStart(2, "0") })}
              </span>
              <span className={styles["chamber-panel__range"]}>
                {range ?? t("Fuga")}
              </span>
            </header>

            <h2 className={styles["chamber-panel__title"]}>
              <Link href={item.href} className={styles["chamber-panel__link"]}>
                {t(item.name)}
              </Link>
            </h2>

            <ul className={styles["chamber-panel__cells"]}>
              {item.mapFiles.map((file) => (
                <li
                  key={file}
                  className={
                    file.endsWith("_advanced")
                      ? `${styles["chamber-panel__cell"]} ${styles["chamber-panel__cell--advanced"]}`
                      : styles["chamber-panel__cell"]
                  }
                >
                  {file.replace("testchmb_a_", "a_").replace("_advanced", "")}
                  {file.endsWith("_advanced") && (
                    <span className={styles["chamber-panel__badge"]}>
                      {t("avanzada")}
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <p className={styles["chamber-panel__summary"]}>
              {t(item.summary)}
            </p>
            <p className={styles["chamber-panel__status"]}>
              {item.mapFiles.length}{" "}
              {item.mapFiles.length === 1
                ? t("archivo de mapa")
                : t("archivos de mapa")}
              <span aria-hidden="true"> · {t("Abrir la ficha")} →</span>
            </p>
          </li>
        );
      })}
    </ol>
  );
}
