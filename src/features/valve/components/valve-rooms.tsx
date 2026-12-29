import Image from "next/image";
import Link from "@/components/ui/link";
import { ValveWheel } from "@/components/ui/valve-wheel";
import { STEAM_PATH } from "@/data/steam-logo";
import type { MediaAsset } from "@/domain/media-asset";
import styles from "./valve-rooms.module.css";

// Lo que enseña cada sala junto a su texto: un solo elemento propio de su tema
export type ValveRoomVisual =
  | { kind: "timeline"; shots: { year: number; image: MediaAsset }[] }
  | {
      kind: "badges";
      people: { name: string; role: string; image: MediaAsset }[];
      more: number;
    }
  | { kind: "device"; image: MediaAsset }
  | {
      kind: "steam";
      eras: { id: string; name: string; years: string }[];
    };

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

// Autor y licencia de cada foto, en pequeño
const credit = (image: MediaAsset) =>
  `${image.credit?.split(";")[0]} · ${image.license}`;

function Visual({ visual }: { visual: ValveRoomVisual }) {
  if (visual.kind === "timeline") {
    return (
      <ol className={styles["valve-room__timeline"]} aria-hidden="true">
        {visual.shots.map(({ year, image }) => (
          <li key={year}>
            <Image src={image.src} alt="" width={100} height={150} />
            <span>{year}</span>
          </li>
        ))}
      </ol>
    );
  }

  if (visual.kind === "badges") {
    return (
      <>
        <ul className={styles["valve-room__badges"]}>
          {visual.people.map(({ name, role, image }) => (
            <li key={name}>
              <span className={styles["valve-room__badge-brand"]}>VALVE</span>
              <Image src={image.src} alt="" width={96} height={96} />
              <strong>{name}</strong>
              <span>{role}</span>
              <small>{credit(image)}</small>
            </li>
          ))}
        </ul>
        <p className={styles["valve-room__more"]}>
          + {visual.more} expedientes más
        </p>
      </>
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
        <figcaption>{credit(image)}</figcaption>
      </figure>
    );
  }

  return (
    <ol className={styles["valve-room__clients"]} aria-hidden="true">
      {visual.eras.map((era) => (
        <li key={era.id} data-era={era.id}>
          <span>
            <svg viewBox="0 0 24 24">
              <path d={STEAM_PATH} />
            </svg>
            Steam
          </span>
          <strong>{era.years}</strong>
          {era.name}
        </li>
      ))}
    </ol>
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
            <ValveWheel className={styles["valve-room__wheel"]} />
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
