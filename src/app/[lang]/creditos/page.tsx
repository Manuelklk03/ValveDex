import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  creditGroups,
  getImageCredits,
  getSourceCredits,
} from "@/features/credits/get-credits";
import { gameTracks } from "@/data/saga-music";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Créditos y fuentes"),
    description: t("Fuentes de los textos e imagenes de ValveDex."),
  };
}

export default async function CreditsPage() {
  const t = await getT();
  const sourceCredits = getSourceCredits(t);
  const imageCredits = getImageCredits(t);

  return (
    <main className={styles["credits-page"]}>
      <Breadcrumb
        items={[
          { label: "Inicio", href: "/" },
          { label: "Créditos y fuentes" },
        ]}
      />

      <header className={styles["credits-page__header"]}>
        <h1 className={styles["credits-page__title"]}>
          {t("Créditos y fuentes")}
        </h1>
        <p className={styles["credits-page__intro"]}>
          {t(
            "Los textos de ValveDex se basan en estas fuentes. Las imágenes y las marcas pertenecen a sus propietarios.",
          )}
        </p>
      </header>

      <section
        className={styles["credits-page__section"]}
        aria-labelledby="sources-title"
      >
        <h2
          id="sources-title"
          className={styles["credits-page__section-title"]}
        >
          {t("Fuentes")} ({sourceCredits.length})
        </h2>
        <div className={styles["credits-page__groups"]}>
          {creditGroups.map((group) => {
            const items = sourceCredits.filter((c) => c.group === group.id);
            if (items.length === 0) return null;
            return (
              <details key={group.id} className={styles["credits-page__group"]}>
                <summary className={styles["credits-page__summary"]}>
                  {t(group.name)} ({items.length})
                </summary>
                <ul className={styles["credits-page__list"]}>
                  {items.map(({ source, usedIn }) => (
                    <li
                      key={source.url}
                      className={styles["credits-page__item"]}
                    >
                      <a
                        href={source.url}
                        className={styles["credits-page__link"]}
                      >
                        {t(source.title)}
                      </a>
                      <p className={styles["credits-page__meta"]}>
                        {t("Usada en:")} {usedIn.join(", ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </section>

      <section
        className={styles["credits-page__section"]}
        aria-labelledby="images-title"
      >
        <h2 id="images-title" className={styles["credits-page__section-title"]}>
          {t("Imágenes")} ({imageCredits.length})
        </h2>
        {imageCredits.length > 0 ? (
          <div className={styles["credits-page__groups"]}>
            {creditGroups.map((group) => {
              const items = imageCredits.filter((c) => c.group === group.id);
              if (items.length === 0) return null;
              return (
                <details
                  key={group.id}
                  className={styles["credits-page__group"]}
                >
                  <summary className={styles["credits-page__summary"]}>
                    {t(group.name)} ({items.length})
                  </summary>
                  <ul className={styles["credits-page__list"]}>
                    {items.map(({ image, usedIn }) => (
                      <li
                        key={image.src}
                        className={styles["credits-page__item"]}
                      >
                        <a
                          href={image.source.url}
                          className={styles["credits-page__link"]}
                        >
                          {t(image.source.title)}
                        </a>
                        <p className={styles["credits-page__meta"]}>
                          {t(usedIn)}
                          {image.credit && ` · ${t(image.credit)}`}
                          {image.license && " · "}
                          {image.license &&
                            (image.licenseUrl ? (
                              <a
                                href={image.licenseUrl}
                                className={styles["credits-page__link"]}
                              >
                                {t(image.license)}
                              </a>
                            ) : (
                              t(image.license)
                            ))}
                        </p>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </div>
        ) : (
          <p className={styles["credits-page__meta"]}>
            {t("Todavía no hay imágenes.")}
          </p>
        )}
      </section>

      <section
        className={styles["credits-page__section"]}
        aria-labelledby="music-title"
      >
        <h2 id="music-title" className={styles["credits-page__section-title"]}>
          {t("Música")}
        </h2>
        <ul className={styles["credits-page__list"]}>
          {Object.values(gameTracks)
            .flat()
            .map((track) => (
              <li key={track.title} className={styles["credits-page__item"]}>
                {"id" in track ? (
                  <a
                    href={`https://www.youtube.com/watch?v=${track.id}`}
                    className={styles["credits-page__link"]}
                  >
                    {track.title}
                  </a>
                ) : (
                  track.title
                )}
                <p className={styles["credits-page__meta"]}>
                  {"clip" in track &&
                    `${t("fragmento de 25 segundos de {file}", { file: track.origin })} · `}
                  © Valve
                </p>
              </li>
            ))}
          <li className={styles["credits-page__item"]}>
            {t("Sonidos de menú de Half-Life e intro de Valve de Portal 2")}
            <p className={styles["credits-page__meta"]}>© Valve</p>
          </li>
        </ul>
      </section>
    </main>
  );
}
