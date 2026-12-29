import Image from "next/image";
import Link from "@/components/ui/link";
import type { Entry } from "@/domain/entry";
import { getEntryThumbnail } from "@/features/catalog/get-entries";
import { getTileFacts } from "@/features/catalog/get-entry-facts";
import { getGameById } from "@/features/universes/get-universes";
import styles from "./entry-card.module.css";

type EntryCardProps = {
  entry: Entry;
};

export function EntryCard({ entry }: EntryCardProps) {
  // La primera aparición con imagen da la miniatura; la tarjeta enseña dos datos y los juegos en los que sale
  const thumbnail = entry.appearances
    .map((appearance) => getEntryThumbnail(entry, appearance.gameId))
    .find((image) => image !== undefined);
  const initials = entry.name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  const facts = getTileFacts(entry, 2);
  const gameNames = entry.appearances.flatMap((appearance) => {
    const game = getGameById(appearance.gameId);
    return game ? [game.name] : [];
  });
  const shown = gameNames.slice(0, 2).join(" · ");
  const rest = gameNames.length - 2;

  return (
    <article
      className={`${styles["entry-card"]} ${styles[`entry-card--${entry.category}`]}`}
    >
      {/* El recuadro está siempre: así todas las tarjetas de una fila miden lo mismo */}
      <div className={styles["entry-card__media"]}>
        {thumbnail ? (
          <Image
            src={thumbnail.src}
            alt=""
            width={thumbnail.width}
            height={thumbnail.height}
            sizes="18rem"
            className={styles["entry-card__image"]}
          />
        ) : (
          <span className={styles["entry-card__initials"]} aria-hidden="true">
            {initials}
          </span>
        )}
      </div>
      <h3 className={styles["entry-card__title"]}>
        <Link
          href={`/fichas/${entry.slug}`}
          className={styles["entry-card__link"]}
        >
          {entry.name}
        </Link>
      </h3>
      <p className={styles["entry-card__summary"]}>{entry.summary}</p>
      {facts.length > 0 && (
        <ul className={styles["entry-card__facts"]}>
          {facts.map((fact) => (
            <li key={fact.label} className={styles["entry-card__fact"]}>
              <span className={styles["entry-card__fact-label"]}>
                {fact.label}
              </span>{" "}
              {fact.value}
            </li>
          ))}
        </ul>
      )}
      <p className={styles["entry-card__meta"]}>
        {shown}
        {rest > 0 && ` · +${rest}`}
        <span className={styles["entry-card__arrow"]} aria-hidden="true">
          →
        </span>
      </p>
    </article>
  );
}
