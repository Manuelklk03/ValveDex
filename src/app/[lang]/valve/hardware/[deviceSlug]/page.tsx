import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Image from "next/image";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { hardwareCategoryLabels } from "@/features/valve/hardware-category-labels";
import { ValveHero } from "@/features/valve/components/valve-hero";
import {
  getValveHardware,
  getValveHardwareBySlug,
} from "@/features/valve/get-valve-hardware";
import { getMilestonesForDevice } from "@/features/valve/get-valve-links";
import styles from "../../valve-page.module.css";
import { getT } from "@/lib/i18n/server";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getValveHardware().map((device) => ({ deviceSlug: device.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/valve/hardware/[deviceSlug]">): Promise<Metadata> {
  const { deviceSlug } = await params;
  const device = getValveHardwareBySlug(deviceSlug);
  const t = await getT();
  return {
    title: t(device?.name ?? "Dispositivo no encontrado"),
    description: t(device?.tagline ?? "Descripción no encontrada"),
  };
}

export default async function ValveDevicePage({
  params,
}: PageProps<"/[lang]/valve/hardware/[deviceSlug]">) {
  const { deviceSlug } = await params;
  const device = getValveHardwareBySlug(deviceSlug);
  if (!device) return notFound();

  const t = await getT();
  const devices = getValveHardware();
  const index = devices.findIndex((item) => item.id === device.id);
  const previous = devices[index - 1];
  const next = devices[index + 1];
  const milestones = getMilestonesForDevice(device.slug);

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Inicio", href: "/" },
              { label: "Valve", href: "/valve" },
              { label: "Hardware", href: "/valve/hardware" },
              { label: device.name },
            ]}
          />
        }
        eyebrow={`${t(hardwareCategoryLabels[device.category])} · ${device.year}`}
        title={t(device.name)}
        intro={t(device.tagline)}
        wide
        media={
          device.image && (
            <figure className={styles["valve-page__figure"]}>
              <Image
                src={device.image.src}
                alt={t(device.image.alt)}
                width={device.image.width}
                height={device.image.height}
                sizes="(min-width: 56rem) 34rem, 100vw"
                priority
                className={styles["valve-page__figure-image"]}
              />
              <figcaption className={styles["valve-page__caption"]}>
                {t("Foto:")}{" "}
                {device.image.credit && t(device.image.credit).split(";")[0]} ·{" "}
                <a
                  href={device.image.licenseUrl}
                  className={styles["valve-page__caption-link"]}
                >
                  {t(device.image.license ?? "")}
                </a>{" "}
                ·{" "}
                <a
                  href={device.image.source.url}
                  className={styles["valve-page__caption-link"]}
                >
                  {device.image.source.kind === "official"
                    ? t("Tienda de Steam")
                    : "Wikimedia Commons"}
                </a>
              </figcaption>
            </figure>
          )
        }
      />
      <div className={styles["valve-page"]}>
        <section
          className={styles["valve-page__section"]}
          aria-labelledby="summary-title"
        >
          <h2
            id="summary-title"
            className={styles["valve-page__section-title"]}
          >
            {t("Resumen")}
          </h2>
          <p className={styles["valve-page__text"]}>{t(device.summary)}</p>
        </section>

        {device.specs.length > 0 && (
          <section
            className={styles["valve-page__section"]}
            aria-labelledby="specs-title"
          >
            <h2
              id="specs-title"
              className={styles["valve-page__section-title"]}
            >
              {t("Especificaciones")}
            </h2>
            <dl className={styles["valve-page__specs"]}>
              {device.specs.map((spec) => (
                <div key={spec.label} className={styles["valve-page__spec"]}>
                  <dt className={styles["valve-page__spec-label"]}>
                    {t(spec.label)}
                  </dt>
                  <dd>{t(spec.value)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {milestones.length > 0 && (
          <section
            className={styles["valve-page__section"]}
            aria-labelledby="history-title"
          >
            <h2
              id="history-title"
              className={styles["valve-page__section-title"]}
            >
              {t("En la historia de Valve")}
            </h2>
            <ul className={styles["valve-page__related"]}>
              {milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className={styles["valve-page__related-item"]}
                >
                  <span className={styles["valve-page__related-year"]}>
                    {milestone.year}
                  </span>
                  <Link
                    href="/valve/historia"
                    className={styles["valve-page__related-link"]}
                  >
                    {t(milestone.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section
          className={styles["valve-page__section"]}
          aria-labelledby="sources-title"
        >
          <h2
            id="sources-title"
            className={styles["valve-page__section-title"]}
          >
            {t("Fuentes")}
          </h2>
          <ul className={styles["valve-page__sources"]}>
            {device.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className={styles["valve-page__source-link"]}
                >
                  {t(source.title)}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <nav
          className={styles["valve-page__pager"]}
          aria-label={t("Otros dispositivos")}
        >
          {previous ? (
            <Link
              href={`/valve/hardware/${previous.slug}`}
              className={styles["valve-page__source-link"]}
            >
              ← {t(previous.name)}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/valve/hardware/${next.slug}`}
              className={styles["valve-page__source-link"]}
            >
              {t(next.name)} →
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
