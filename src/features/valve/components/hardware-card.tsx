import Image from "next/image";
import Link from "next/link";
import type { ValveHardware } from "@/domain/valve-hardware";
import { hardwareCategoryLabels } from "@/features/valve/hardware-category-labels";
import styles from "./hardware-card.module.css";

export function HardwareCard({ hardware }: { hardware: ValveHardware }) {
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
            alt={hardware.image.alt}
            width={hardware.image.width}
            height={hardware.image.height}
            sizes="(min-width: 64rem) 34rem, 100vw"
            className={styles["hardware-card__image"]}
          />
          <figcaption className={styles["hardware-card__caption"]}>
            Foto: {hardware.image.credit?.split(";")[0]} ·{" "}
            <a
              href={hardware.image.licenseUrl}
              className={styles["hardware-card__caption-link"]}
            >
              {hardware.image.license}
            </a>{" "}
            ·{" "}
            <a
              href={hardware.image.source.url}
              className={styles["hardware-card__caption-link"]}
            >
              {hardware.image.source.kind === "official"
                ? "Tienda de Steam"
                : "Wikimedia Commons"}
            </a>
          </figcaption>
        </figure>
      )}
      <header className={styles["hardware-card__header"]}>
        <div className={styles["hardware-card__meta"]}>
          <span className={styles["hardware-card__year"]}>{hardware.year}</span>
          <span className={styles["hardware-card__category"]}>
            {hardwareCategoryLabels[hardware.category]}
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
            {hardware.name}
          </Link>
        </h2>
        <p className={styles["hardware-card__tagline"]}>{hardware.tagline}</p>
      </header>

      <p className={styles["hardware-card__summary"]}>{hardware.summary}</p>
      <p className={styles["hardware-card__more"]} aria-hidden="true">
        Ver la ficha →
      </p>

      {hardware.specs.length > 0 && (
        <dl className={styles["hardware-card__specs"]}>
          {hardware.specs.map((spec) => (
            <div key={spec.label} className={styles["hardware-card__spec"]}>
              <dt className={styles["hardware-card__spec-label"]}>
                {spec.label}
              </dt>
              <dd className={styles["hardware-card__spec-value"]}>
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {hardware.sources.length > 0 && (
        <footer className={styles["hardware-card__sources"]}>
          <span className={styles["hardware-card__spec-label"]}>Fuentes:</span>
          {hardware.sources.map((source) => (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles["hardware-card__source-link"]}
            >
              {source.title}
            </a>
          ))}
        </footer>
      )}
    </article>
  );
}
