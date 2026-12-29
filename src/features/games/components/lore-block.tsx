import Image from "next/image";
import Link from "@/components/ui/link";
import type { LoreParagraph } from "@/domain/game-lore";
import { getLoreScene } from "../get-lore-scene";
import styles from "./lore-block.module.css";

// Un párrafo del lore; si tiene escena, va sobre una captura del juego con enlace a su ficha
export function LoreBlock({
  paragraph,
  gameId,
}: {
  paragraph: LoreParagraph;
  gameId: string;
}) {
  const scene = paragraph.scene
    ? getLoreScene(paragraph.scene, gameId)
    : undefined;

  if (!scene) return <p className={styles["lore-block"]}>{paragraph.text}</p>;

  return (
    <figure className={styles["lore-block__scene"]}>
      <Image
        src={scene.src}
        alt={scene.alt}
        fill
        sizes="(max-width: 48rem) 100vw, 48rem"
        className={styles["lore-block__image"]}
      />
      <figcaption className={styles["lore-block__caption"]}>
        <p className={styles["lore-block__text"]}>{paragraph.text}</p>
        <Link
          href={`/fichas/${scene.slug}`}
          className={styles["lore-block__link"]}
        >
          {scene.name} →
        </Link>
      </figcaption>
    </figure>
  );
}
