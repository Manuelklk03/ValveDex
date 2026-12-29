import Image from "next/image";
import Link from "@/components/ui/link";
import { getT } from "@/lib/i18n/server";
import styles from "./chapter-register.module.css";

export type ChapterRegisterItem = {
  id: string;
  name: string;
  href: string;
  summary: string;
  chapter: number;
  mapFiles: string[];
  image?: { src: string; width: number; height: number };
};

type ChapterRegisterProps = {
  items: ChapterRegisterItem[];
};

function chapterLabel(chapter: number) {
  return String(chapter).padStart(2, "0");
}

// Mapas de Half-Life 1 como registro de incidentes de Black Mesa: un capítulo por fila, en orden de juego,
// con su captura, sus archivos de mapa completos y un índice para saltar de uno a otro
export async function ChapterRegister({ items }: ChapterRegisterProps) {
  const t = await getT();

  return (
    <div className={styles["chapter-register"]}>
      <nav
        className={styles["chapter-register__index"]}
        aria-label={t("Saltar a un capítulo")}
      >
        <p className={styles["chapter-register__index-title"]}>
          {t("Registro de incidentes")}
        </p>
        <a
          href="#registro-capitulos"
          className={styles["chapter-register__skip"]}
        >
          {t("Saltar el índice")}
        </a>
        <ol className={styles["chapter-register__ticks"]}>
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#cap-${item.chapter}`}
                className={styles["chapter-register__tick"]}
                aria-label={`${item.chapter === 0 ? t("Entrenamiento") : t("Capítulo {n}", { n: item.chapter })}: ${t(item.name)}`}
              >
                {chapterLabel(item.chapter)}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <ol
        id="registro-capitulos"
        tabIndex={-1}
        className={styles["chapter-register__list"]}
      >
        {items.map((item) => (
          <li
            key={item.id}
            id={`cap-${item.chapter}`}
            className={styles["chapter-register__item"]}
          >
            <div className={styles["chapter-register__rail"]}>
              <span className={styles["chapter-register__label"]}>
                {item.chapter === 0 ? t("Entrenamiento") : t("Capítulo")}
              </span>
              <span
                className={styles["chapter-register__number"]}
                aria-hidden="true"
              >
                {chapterLabel(item.chapter)}
              </span>
            </div>

            <div className={styles["chapter-register__body"]}>
              <h2 className={styles["chapter-register__title"]}>
                <Link
                  href={item.href}
                  className={styles["chapter-register__link"]}
                >
                  {t(item.name)}
                </Link>
              </h2>
              <ul className={styles["chapter-register__files"]}>
                {item.mapFiles.map((file) => (
                  <li key={file} className={styles["chapter-register__file"]}>
                    {file}
                  </li>
                ))}
              </ul>
              <p className={styles["chapter-register__summary"]}>
                {t(item.summary)}
              </p>
              <span
                className={styles["chapter-register__open"]}
                aria-hidden="true"
              >
                {t("Abrir expediente")}
              </span>
            </div>

            <div
              className={styles["chapter-register__capture"]}
              aria-hidden="true"
            >
              {item.image ? (
                <Image
                  src={item.image.src}
                  alt=""
                  fill
                  sizes="(min-width: 56rem) 18rem, 100vw"
                  className={styles["chapter-register__image"]}
                />
              ) : (
                <span className={styles["chapter-register__empty"]}>
                  {t("Sin captura")}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
