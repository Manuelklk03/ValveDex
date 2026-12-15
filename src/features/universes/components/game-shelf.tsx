"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { MediaAsset } from "@/domain/media-asset";
import styles from "./game-shelf.module.css";

export type ShelfGame = {
  id: string;
  name: string;
  year: number;
  entryCount: number;
  cover?: MediaAsset;
  // Dossier del juego, ya dibujado por el servidor
  dossier: ReactNode;
};

// Estantería de una etapa: las portadas de sus juegos y, debajo, el dossier del elegido.
// Se ve el universo entero de un vistazo y los dossiers no se repiten uno tras otro.
export function GameShelf({ games }: { games: ShelfGame[] }) {
  const [selectedId, setSelectedId] = useState(games[0]?.id);

  return (
    <div className={styles["game-shelf"]}>
      <ul
        className={styles["game-shelf__list"]}
        aria-label="Juegos de la etapa"
      >
        {games.map((game) => {
          const isSelected = game.id === selectedId;
          return (
            <li key={game.id} className={styles["game-shelf__item"]}>
              <button
                type="button"
                className={styles["game-shelf__button"]}
                aria-pressed={isSelected}
                aria-controls={`dossier-${game.id}`}
                onClick={() => setSelectedId(game.id)}
              >
                <span
                  className={styles["game-shelf__cover"]}
                  aria-hidden="true"
                >
                  {game.cover ? (
                    <Image
                      src={game.cover.src}
                      alt=""
                      fill
                      sizes="8rem"
                      className={styles["game-shelf__image"]}
                    />
                  ) : (
                    <span className={styles["game-shelf__plate"]}>
                      {game.year}
                    </span>
                  )}
                </span>
                <span className={styles["game-shelf__year"]}>{game.year}</span>
                <span className={styles["game-shelf__name"]}>{game.name}</span>
                <span className={styles["game-shelf__count"]}>
                  {game.entryCount} {game.entryCount === 1 ? "ficha" : "fichas"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {games.map((game) => (
        <div
          key={game.id}
          id={`dossier-${game.id}`}
          className={styles["game-shelf__panel"]}
          hidden={game.id !== selectedId}
        >
          {game.dossier}
        </div>
      ))}
    </div>
  );
}
