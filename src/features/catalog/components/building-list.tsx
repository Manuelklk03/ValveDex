import Image from "next/image";
import type { Building } from "@/domain/building";
import { getT } from "@/lib/i18n/server";
import styles from "./building-list.module.css";

type BuildingListProps = {
  buildings: Building[];
};

// Desplegable con las construcciones del Engineer y sus niveles, dentro de su tarjeta
export async function BuildingList({ buildings }: BuildingListProps) {
  const t = await getT();

  if (buildings.length === 0) {
    return null;
  }

  return (
    <details className={styles["building-list"]}>
      <summary className={styles["building-list__toggle"]}>
        {t("Construcciones y niveles")} ({buildings.length})
      </summary>
      <ul className={styles["building-list__items"]}>
        {buildings.map((building) => (
          <li key={building.id} className={styles["building-list__item"]}>
            {building.image && (
              <figure className={styles["building-list__figure"]}>
                <Image
                  src={building.image.src}
                  alt={t(building.image.alt)}
                  width={building.image.width}
                  height={building.image.height}
                  sizes="160px"
                  className={styles["building-list__image"]}
                />
                <figcaption className={styles["building-list__credit"]}>
                  {t(building.image.credit ?? "")} ·{" "}
                  {t(building.image.license ?? "")}
                </figcaption>
              </figure>
            )}
            <h3 className={styles["building-list__name"]}>
              {t(building.name)}
            </h3>
            <p className={styles["building-list__summary"]}>
              {t(building.summary)}
            </p>
            <ol className={styles["building-list__levels"]}>
              {building.levels.map((level) => (
                <li
                  key={level.level}
                  className={styles["building-list__level"]}
                >
                  <strong>{t("Nivel {n}", { n: level.level })}</strong>
                  <ul className={styles["building-list__stats"]}>
                    {level.stats.map((stat) => (
                      <li key={stat.label}>
                        <span>{t(stat.label)}:</span> {t(stat.value)}
                      </li>
                    ))}
                  </ul>
                  {level.note && (
                    <p className={styles["building-list__note"]}>
                      {t(level.note)}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            <p className={styles["building-list__sources"]}>
              {t("Fuente:")}{" "}
              {building.sources.map((source, index) => (
                <span key={source.url}>
                  {index > 0 && ", "}
                  <a href={source.url}>{t(source.title)}</a>
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}
