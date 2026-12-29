import type { Trailer, YoutubeVideo } from "@/data/videos";
import styles from "./video-list.module.css";
import { getT } from "@/lib/i18n/server";

// Vídeos oficiales: los de YouTube se cargan al acercarse; los de Steam no descargan nada hasta darle a reproducir
export async function VideoList({
  trailers = [],
  youtube = [],
}: {
  trailers?: Trailer[];
  youtube?: YoutubeVideo[];
}) {
  const t = await getT();
  return (
    <ul className={styles["video-list"]}>
      {youtube.map(({ title, youtubeId }) => (
        <li key={youtubeId}>
          <iframe
            className={styles["video-list__player"]}
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
            title={t(title)}
            loading="lazy"
            allow="encrypted-media; picture-in-picture; fullscreen"
          />
          <p className={styles["video-list__caption"]}>
            {t(title)} · {t("Vídeo de Valve en YouTube")}
          </p>
        </li>
      ))}
      {trailers.map(({ title, src, poster, page }) => (
        <li key={src}>
          <video
            className={styles["video-list__player"]}
            src={src}
            poster={poster}
            controls
            preload="none"
            aria-label={t(title)}
          />
          <p className={styles["video-list__caption"]}>
            {t(title)} ·{" "}
            <a href={page}>
              {t("Si no se reproduce, míralo en la tienda de Steam")}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}
