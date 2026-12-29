import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { STEAM_PATH } from "@/data/steam-logo";
import { ValveNav } from "@/features/valve/components/valve-nav";
import { SteamEras } from "@/features/valve/components/steam-eras";
import { getSteamEras } from "@/features/valve/get-steam-eras";
import styles from "./steam-page.module.css";
import { getT, localize } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Steam"),
    description: t(
      "La historia de Steam por épocas, desde la beta de 2002 hasta el cliente unificado del Steam Deck.",
    ),
  };
}

// Cifras de cabecera (fuente: Steam, Wikipedia en inglés, la misma de los hechos de cada época)
const steamFacts = [
  { label: "Beta", value: "22 mar 2002" },
  { label: "Lanzamiento", value: "12 sep 2003" },
  { label: "Usuarios activos al mes, 2021", value: "132 millones" },
];

export default async function SteamPage() {
  const t = await getT();
  return (
    <main className={styles["steam-page"]}>
      <SmoothScroll />

      <div className={styles["steam-page__client"]}>
        <p className={styles["steam-page__menu"]} aria-hidden="true">
          <span>Steam</span>
          <span>{t("Ver")}</span>
          <span>{t("Amigos")}</span>
          <span>{t("Juegos")}</span>
          <span>{t("Ayuda")}</span>
        </p>
        <ValveNav />
      </div>

      <div className={styles["steam-page__intro"]}>
        <Breadcrumb
          items={[
            { label: "Inicio", href: "/" },
            { label: "Valve", href: "/valve" },
            { label: "Steam" },
          ]}
        />

        <header className={styles["steam-page__header"]}>
          <h1 className={styles["steam-page__title"]}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={STEAM_PATH} />
            </svg>
            Steam
          </h1>
          <p className={styles["steam-page__lead"]}>
            {t(
              "La plataforma de distribución digital de Valve, contada por épocas. Cada una recupera el aspecto del cliente de entonces.",
            )}
          </p>

          <dl className={styles["steam-page__facts"]}>
            {steamFacts.map((fact) => (
              <div key={fact.label} className={styles["steam-page__fact"]}>
                <dt className={styles["steam-page__fact-label"]}>
                  {t(fact.label)}
                </dt>
                <dd className={styles["steam-page__fact-value"]}>
                  {t(fact.value)}
                </dd>
              </div>
            ))}
          </dl>
        </header>
      </div>

      <SteamEras eras={await localize(getSteamEras())} />
    </main>
  );
}
