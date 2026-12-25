import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Link from "next/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { HardwareCard } from "@/features/valve/components/hardware-card";
import { ValveHero } from "@/features/valve/components/valve-hero";
import styles from "./hardware-page.module.css";

export const metadata: Metadata = {
  title: "Hardware de Valve",
  description:
    "Dispositivos, mandos, realidad virtual y ordenadores desarrollados por Valve.",
};

export default function ValveHardwarePage() {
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
        title="Hardware de Valve"
        intro="De la experimentación con controladores hápticos y sistemas de realidad virtual a escala de habitación, hasta ordenadores portátiles para juegos. El recorrido tecnológico de los dispositivos diseñados por Valve."
      />
      <div className={styles["hardware-page"]}>
        <nav
          className={styles["hardware-page__rail"]}
          aria-label="Cronología de dispositivos"
        >
          <ol className={styles["hardware-page__rail-list"]}>
            {hardwareList.map((device) => (
              <li
                key={device.id}
                className={styles["hardware-page__rail-item"]}
              >
                <a
                  href={`#${device.slug}`}
                  data-category={device.category}
                  className={styles["hardware-page__rail-link"]}
                >
                  <span className={styles["hardware-page__rail-year"]}>
                    {device.year}
                  </span>
                  <span className={styles["hardware-page__rail-name"]}>
                    {device.name}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section
          className={styles["hardware-page__grid"]}
          aria-label="Catálogo de hardware de Valve"
        >
          {hardwareList.map((device) => (
            <HardwareCard key={device.id} hardware={device} />
          ))}
        </section>

        <nav
          className={styles["hardware-page__nav"]}
          aria-label="Secciones relacionadas de Valve"
        >
          <Link
            href="/valve/historia"
            className={styles["hardware-page__nav-link"]}
          >
            ← Ver la historia completa de Valve
          </Link>
          <Link
            href="/valve/steam"
            className={styles["hardware-page__nav-link"]}
          >
            Conocer las épocas de Steam →
          </Link>
        </nav>
      </div>
    </main>
  );
}
