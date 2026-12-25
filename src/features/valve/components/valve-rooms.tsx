import Image from "next/image";
import Link from "next/link";
import { STEAM_PATH } from "@/data/steam-logo";
import type { MediaAsset } from "@/domain/media-asset";
import styles from "./valve-rooms.module.css";

// Lo que enseña cada sala junto a su texto: un solo elemento propio de su tema
export type ValveRoomVisual =
  | { kind: "years"; counts: { year: number; count: number }[] }
  | { kind: "names"; names: string[] }
  | { kind: "device"; image: MediaAsset }
  | { kind: "steam"; eras: { name: string; years: string }[] };

export type ValveRoom = {
  id: "history" | "steam" | "hardware" | "people";
  title: string;
  kicker: string;
  summary: string;
  // Dato corto que se lee de un vistazo («11 hitos», «3 épocas»…)
  meta: string;
  href: string;
  visual: ValveRoomVisual;
};

type ValveRoomsProps = {
  rooms: ValveRoom[];
};

function Visual({ visual }: { visual: ValveRoomVisual }) {
  if (visual.kind === "years") {
    return (
      <div className={styles["valve-room__years"]} aria-hidden="true">
        <ol>
          {visual.counts.map(({ year, count }) => (
            <li key={year} style={{ height: `${0.5 + count * 1.25}rem` }} />
          ))}
        </ol>
        <p>
          <span>{visual.counts[0]?.year}</span>
          <span>{visual.counts.at(-1)?.year}</span>
        </p>
      </div>
    );
  }

  if (visual.kind === "names") {
    return (
      <ul className={styles["valve-room__names"]} aria-hidden="true">
        {visual.names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    );
  }

  if (visual.kind === "device") {
    const { image } = visual;

    return (
      <figure className={styles["valve-room__device"]}>
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 64rem) 34rem, 100vw"
        />
        <figcaption>
          {image.credit?.split(";")[0]} · {image.license}
        </figcaption>
      </figure>
    );
  }

  return (
    <div className={styles["valve-room__steam"]} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={STEAM_PATH} />
      </svg>
      <ol>
        {visual.eras.map((era) => (
          <li key={era.name}>
            <strong>{era.years}</strong>
            {era.name}
          </li>
        ))}
      </ol>
    </div>
  );
}

// Las cuatro salas de Valve como carpetas del archivo: la hoja asoma por arriba y sube al pasar el ratón. El enlace
// cubre toda la carpeta
export function ValveRooms({ rooms }: ValveRoomsProps) {
  return (
    <ol className={styles["valve-rooms"]}>
      {rooms.map((room) => (
        <li
          key={room.id}
          className={`${styles["valve-room"]} ${styles[`valve-room--${room.id}`]}`}
        >
          <div className={styles["valve-room__body"]}>
            <p className={styles["valve-room__kicker"]}>{room.kicker}</p>
            <h2 className={styles["valve-room__title"]}>
              <Link href={room.href} className={styles["valve-room__link"]}>
                {room.title}
              </Link>
            </h2>
            <p className={styles["valve-room__summary"]}>{room.summary}</p>
            <p className={styles["valve-room__meta"]}>
              <span>{room.meta}</span>
              <span className={styles["valve-room__enter"]} aria-hidden="true">
                Entrar →
              </span>
            </p>
          </div>
          <div className={styles["valve-room__paper"]}>
            <Visual visual={room.visual} />
          </div>
        </li>
      ))}
    </ol>
  );
}
