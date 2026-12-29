import Image from "next/image";
import Link from "@/components/ui/link";
import type { ValveHardware } from "@/domain/valve-hardware";
import { hardwareCategoryLabels } from "@/features/valve/hardware-category-labels";
import { getT } from "@/lib/i18n/server";
import styles from "./hardware-card.module.css";

export async function HardwareCard({ hardware }: { hardware: ValveHardware }) {
  const t = await getT();

  return (
    <article
      id={hardware.slug}
      data-category={hardware.category}
      className={styles["hardware-card"]}
      aria-labelledby={`hw-title-${hardware.id}`}
    >
      {hardware.image && (
        <figure className={styles["hardware-card__figure"]}>
          <Image
            src={hardware.image.src}
            alt={t(hardware.image.alt)}
            width={hardware.image.width}
            height={hardware.image.height}
            sizes="(min-width: 64rem) 34rem, 100vw"
            className={styles["hardware-card__image"]}
          />
          <figcaption className={styles["hardware-card__caption"]}>
            {t("Foto:")} {t(hardware.image.credit?.split(";")[0] ?? "")} ·{" "}
            <a
              href={hardware.image.licenseUrl}
              className={styles["hardware-card__caption-link"]}
            >
              {t(hardware.image.license ?? "")}
            </a>{" "}
            ·{" "}
            <a
              href={hardware.image.source.url}
              className={styles["hardware-card__caption-link"]}
            >
              {hardware.image.source.kind === "official"
                ? t("Tienda de Steam")
                : "Wikimedia Commons"}
            </a>
          </figcaption>
        </figure>
      )}
      <header className={styles["hardware-card__header"]}>
        <div className={styles["hardware-card__meta"]}>
          <span className={styles["hardware-card__year"]}>{hardware.year}</span>
          <span className={styles["hardware-card__category"]}>
            {t(hardwareCategoryLabels[hardware.category])}
          </span>
        </div>
        <h2
          id={`hw-title-${hardware.id}`}
          className={styles["hardware-card__title"]}
        >
          <Link
            href={`/valve/hardware/${hardware.slug}`}
            className={styles["hardware-card__title-link"]}
          >
            {t(hardware.name)}
          </Link>
        </h2>
        <p className={styles["hardware-card__tagline"]}>
          {t(hardware.tagline)}
        </p>
      </header>

      <p className={styles["hardware-card__more"]} aria-hidden="true">
        {t("Ver la ficha →")}
      </p>
    </article>
  );
}
