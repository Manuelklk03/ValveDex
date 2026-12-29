import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Link from "@/components/ui/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { HardwareShowcase } from "@/features/valve/components/hardware-showcase";
import { hardwareCategoryLabels } from "@/features/valve/hardware-category-labels";
import { ValveHero } from "@/features/valve/components/valve-hero";
import styles from "./hardware-page.module.css";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Hardware de Valve"),
    description: t(
      "Dispositivos, mandos, realidad virtual y ordenadores desarrollados por Valve.",
    ),
  };
}

export default async function ValveHardwarePage() {
  const t = await getT();
  const hardwareList = getValveHardware();
  // Al cliente solo viaja lo que el escaparate pinta
  const devices = hardwareList.map(({ category, image, ...device }) => ({
    id: device.id,
    slug: device.slug,
    year: device.year,
    name: t(device.name),
    tagline: t(device.tagline),
    specs: device.specs.slice(0, 3).map((spec) => ({
      label: t(spec.label),
      value: t(spec.value),
    })),
    categoryLabel: t(hardwareCategoryLabels[category]),
    image: image && {
      ...image,
      alt: t(image.alt),
      // Con la licencia CC se indica también qué se ha cambiado en la foto
      credit: t(image.credit ?? ""),
      license: t(image.license ?? ""),
    },
  }));

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Inicio", href: "/" },
              { label: "Valve", href: "/valve" },
              { label: "Hardware" },
            ]}
          />
        }
        eyebrow="Valve"
        title={t("Hardware de Valve")}
        intro={t(
          "De la experimentación con controladores hápticos y sistemas de realidad virtual a escala de habitación, hasta ordenadores portátiles para juegos. El recorrido tecnológico de los dispositivos diseñados por Valve.",
        )}
      />
      <div className={styles["hardware-page"]}>
        <HardwareShowcase
          devices={devices}
          labels={{
            list: t("Catálogo de hardware de Valve"),
            photo: t("Foto:"),
            more: t("Ver la ficha →"),
            steamStore: t("Tienda de Steam"),
          }}
        />

        <nav
          className={styles["hardware-page__nav"]}
          aria-label={t("Secciones relacionadas de Valve")}
        >
          <Link
            href="/valve/historia"
            className={styles["hardware-page__nav-link"]}
          >
            {t("← Ver la historia completa de Valve")}
          </Link>
          <Link
            href="/valve/steam"
            className={styles["hardware-page__nav-link"]}
          >
            {t("Conocer las épocas de Steam →")}
          </Link>
        </nav>
      </div>
    </main>
  );
}
