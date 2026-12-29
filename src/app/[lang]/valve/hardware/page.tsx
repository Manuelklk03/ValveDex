import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Link from "@/components/ui/link";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { HardwareCard } from "@/features/valve/components/hardware-card";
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
  // Un tramo por año con dispositivos; los años seguidos sin lanzamientos se juntan en uno corto
  const first = Math.min(...hardwareList.map((device) => device.year));
  const last = Math.max(...hardwareList.map((device) => device.year));
  const spans: { from: number; to: number; devices: typeof hardwareList }[] =
    [];
  for (let year = first; year <= last; year += 1) {
    const devices = hardwareList.filter((device) => device.year === year);
    const previous = spans.at(-1);
    if (devices.length === 0 && previous?.devices.length === 0)
      previous.to = year;
    else spans.push({ from: year, to: year, devices });
  }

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
        <ol
          className={styles["hardware-page__line"]}
          aria-label={t("Catálogo de hardware de Valve")}
        >
          {spans.map(({ from, to, devices }) => (
            <li
              key={from}
              className={
                devices.length > 0
                  ? styles["hardware-page__span"]
                  : `${styles["hardware-page__span"]} ${styles["hardware-page__span--empty"]}`
              }
            >
              <p className={styles["hardware-page__year"]}>
                {from === to ? from : `${from}–${to}`}
                {devices.length === 0 && (
                  <span className="sr-only"> {t("Sin lanzamientos")}</span>
                )}
              </p>
              {devices.length > 0 && (
                <ul className={styles["hardware-page__devices"]}>
                  {devices.map((device) => (
                    <li
                      key={device.id}
                      className={
                        hardwareList.indexOf(device) % 2 === 0
                          ? styles["hardware-page__device"]
                          : `${styles["hardware-page__device"]} ${styles["hardware-page__device--right"]}`
                      }
                    >
                      <HardwareCard hardware={device} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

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
