import Image from "next/image";
import type { ValveHardware } from "@/domain/valve-hardware";
import { hardwareCategoryLabels } from "@/features/valve/hardware-category-labels";
import { getT } from "@/lib/i18n/server";
import styles from "./hardware-timeline.module.css";

type HardwareTimelineProps = {
  devices: ValveHardware[];
};

// Cronología año a año: una columna por año, también los años sin lanzamientos, para que se vean los huecos
export async function HardwareTimeline({ devices }: HardwareTimelineProps) {
  const t = await getT();
  if (devices.length === 0) return null;

  const first = Math.min(...devices.map((device) => device.year));
  const last = Math.max(...devices.map((device) => device.year));
  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  return (
    <nav
      className={styles["hardware-timeline"]}
      aria-labelledby="hardware-timeline-title"
    >
      <h2
        id="hardware-timeline-title"
        className={styles["hardware-timeline__title"]}
      >
        {t("Cronología")} {first}–{last}
      </h2>
      {/* tabIndex: la regla se puede desplazar con las flechas del teclado */}
      <ol
        className={styles["hardware-timeline__years"]}
        tabIndex={0}
        aria-label={t("Años, desplazable")}
      >
        {years.map((year) => {
          const released = devices.filter((device) => device.year === year);
          return (
            <li
              key={year}
              className={
                released.length > 0
                  ? styles["hardware-timeline__year"]
                  : `${styles["hardware-timeline__year"]} ${styles["hardware-timeline__year--empty"]}`
              }
            >
              <span className={styles["hardware-timeline__number"]}>
                {year}
              </span>
              {released.length > 0 ? (
                <ul className={styles["hardware-timeline__devices"]}>
                  {released.map((device) => (
                    <li key={device.id}>
                      <a
                        href={`#${device.slug}`}
                        className={styles["hardware-timeline__device"]}
                      >
                        {device.image && (
                          <Image
                            src={device.image.src}
                            alt=""
                            width={device.image.width}
                            height={device.image.height}
                            sizes="12rem"
                            className={styles["hardware-timeline__photo"]}
                          />
                        )}
                        <span className={styles["hardware-timeline__name"]}>
                          {t(device.name)}
                        </span>
                        <span className={styles["hardware-timeline__category"]}>
                          {t(hardwareCategoryLabels[device.category])}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="sr-only">{t("Sin lanzamientos")}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
