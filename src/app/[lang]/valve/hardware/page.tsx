import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Link from "@/components/ui/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { HardwareCard } from "@/features/valve/components/hardware-card";
import { HardwareTimeline } from "@/features/valve/components/hardware-timeline";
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
        <HardwareTimeline devices={hardwareList} />

        <section
          className={styles["hardware-page__grid"]}
          aria-label={t("Catálogo de hardware de Valve")}
        >
          {hardwareList.map((device) => (
            <HardwareCard key={device.id} hardware={device} />
          ))}
        </section>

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
