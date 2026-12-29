import Link from "@/components/ui/link";
import type { Entry } from "@/domain/entry";
import { EntryCard } from "./entry-card";
import { getT } from "@/lib/i18n/server";
import styles from "./entry-row.module.css";

type EntryRowProps = {
  id: string;
  index: number;
  title: string;
  href: string;
  entries: Entry[];
  // Fichas de la categoría, cuando la fila solo enseña las primeras
  total?: number;
};

export async function EntryRow({
  id,
  index,
  title,
  href,
  entries,
  total = entries.length,
}: EntryRowProps) {
  const titleId = `${id}-title`;
  const t = await getT();

  return (
    <section
      id={id}
      className={`${styles["entry-row"]} ${styles[`entry-row--${id}`]}`}
      aria-labelledby={titleId}
    >
      <div className={styles["entry-row__header"]}>
        <span className={styles["entry-row__index"]} aria-hidden="true">
          {String(index).padStart(2, "0")}
        </span>
        <h2 id={titleId} className={styles["entry-row__title"]}>
          {t(title)}
        </h2>
        <span className={styles["entry-row__count"]}>
          {t(total === 1 ? "{n} ficha" : "{n} fichas", { n: total })}
        </span>
        <Link href={href} className={styles["entry-row__more"]}>
          {t("Ver todo")}
          <span className="sr-only">
            {" "}
            {t("en {title}", { title: t(title) })}
          </span>
        </Link>
      </div>
      <ul className={styles["entry-row__list"]}>
        {entries.map((entry) => (
          <li key={entry.id} className={styles["entry-row__item"]}>
            <EntryCard entry={entry} />
          </li>
        ))}
      </ul>
    </section>
  );
}
