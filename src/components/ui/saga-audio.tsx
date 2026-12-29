"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Track } from "@/data/saga-music";
import { useT } from "@/lib/i18n/client";
import {
  SAGA_HOVER_EVENT,
  musicKeyFromPath,
  musicName,
  sameUniverse,
  shuffle,
  tracksFor,
} from "@/lib/saga-sound";
import { readSound, subscribeSound, writeSound } from "@/lib/sound-preference";
import { createYouTubePlayer, type YouTubePlayer } from "@/lib/youtube-player";
import { INTRO_EVENT } from "./valve-intro";
import styles from "./saga-audio.module.css";

// Lo que hay que quedarse señalando algo para que cambie la música
const DELAY = 700;
const VOLUME = 0.45;

// Sonidos de menú de Half-Life: uno al señalar y otro al elegir
const clips = new Map<string, HTMLAudioElement>();
function blip(name: "hover" | "select") {
  let clip = clips.get(name);
  if (!clip) {
    clip = new Audio(`/audio/ui/${name}.wav`);
    clip.volume = name === "hover" ? 0.25 : 0.45;
    clips.set(name, clip);
  }
  clip.currentTime = 0;
  // El navegador puede negarse hasta que haya un clic en la página
  void clip.play().catch(() => {});
}

// Lo que está sonando: la lista, el orden barajado de cada una y el fragmento si no hay vídeo
type Deck = {
  key: string | null;
  track: Track | null;
  queues: Map<string, { list: Track[]; next: number }>;
  clip: HTMLAudioElement | null;
  youtube: YouTubePlayer | null;
  // El navegador no ha dejado empezar: se reintenta con el primer clic
  waiting: boolean;
  // Mientras suena la intro no puede sonar nada más
  hold: boolean;
};

// La siguiente pista de una lista; al acabarse se vuelve a barajar
function take(deck: Deck, key: string) {
  let queue = deck.queues.get(key);
  if (!queue || queue.next >= queue.list.length) {
    queue = { list: shuffle(tracksFor(key)), next: 0 };
    deck.queues.set(key, queue);
  }
  return queue.list[queue.next++];
}

export function SagaAudio() {
  const t = useT();
  const enabled = useSyncExternalStore(subscribeSound, readSound, () => false);
  const pathname = usePathname();
  const [now, setNow] = useState<{ key: string; track: Track } | null>(null);
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const deck = useRef<Deck>({
    key: null,
    track: null,
    queues: new Map(),
    clip: null,
    youtube: null,
    waiting: false,
    hold: false,
  });
  // Cambio pendiente por tener algo señalado
  const timer = useRef(0);

  const start = useRef((track: Track) => {
    const state = deck.current;
    state.clip?.pause();
    state.clip = null;
    state.waiting = true;
    if ("id" in track) {
      state.youtube?.load(track.id);
      return;
    }
    state.youtube?.pause();
    const clip = new Audio(track.clip);
    clip.volume = VOLUME;
    clip.onplay = () => {
      if (state.hold) return clip.pause();
      state.waiting = false;
      setPlaying(true);
    };
    clip.onpause = () => {
      if (state.clip === clip) setPlaying(false);
    };
    clip.onended = () => {
      if (state.clip === clip && state.key) play.current(state.key);
    };
    state.clip = clip;
    void clip.play().catch(() => {});
  });

  const play = useRef((key: string) => {
    const track = take(deck.current, key);
    if (!track) return;
    deck.current.key = key;
    deck.current.track = track;
    setNow({ key, track });
    start.current(track);
  });

  // Otra lista: dentro del mismo universo entra cuando acabe la canción; si no, ya
  const request = useRef((key: string) => {
    const state = deck.current;
    // Lo que se estuviera señalando ya no manda
    window.clearTimeout(timer.current);
    if (key === state.key) return;
    if (state.track && state.key && sameUniverse(state.key, key))
      state.key = key;
    else play.current(key);
  });

  // La página manda: al entrar en un universo o en un juego cambia la lista
  useEffect(() => {
    // Una página sin música propia deja la que suena; si no suena nada, empieza la de Valve
    const next =
      musicKeyFromPath(pathname) ?? (deck.current.key ? null : "valve");
    if (enabled && next) request.current(next);
  }, [enabled, pathname]);

  useEffect(() => {
    if (!enabled || !frame.current) return;
    const state = deck.current;
    const stop = createYouTubePlayer(frame.current, {
      ready: (youtube) => {
        state.youtube = youtube;
        // Lo que se pidió mientras cargaba el reproductor
        if (state.track && "id" in state.track) youtube.load(state.track.id);
      },
      playing: (value) => {
        if (value && state.hold) return state.youtube?.pause();
        if (value) state.waiting = false;
        if (!state.clip) setPlaying(value);
      },
      ended: (videoId) => {
        const { key, track } = state;
        if (key && track && "id" in track && track.id === videoId)
          play.current(key);
      },
    });

    let pointed: string | null = null;
    let lastHover: Element | null = null;

    // Señalar solo cambia la música si es de otro universo
    const other = (next: string) =>
      !state.key || !sameUniverse(state.key, next);

    const point = (next: string | null) => {
      if (next === pointed) return;
      pointed = next;
      window.clearTimeout(timer.current);
      if (next && other(next))
        timer.current = window.setTimeout(() => play.current(next), DELAY);
    };
    const keyOf = (target: Element) => {
      const link = target.closest("a");
      const from =
        link && link.origin === window.location.origin
          ? musicKeyFromPath(link.pathname)
          : null;
      // Solo universos y juegos cambian la música al señalarlos, no la portada ni Valve
      if (from && from !== "valve") return from;
      return (
        target.closest<HTMLElement>("[data-saga-sound]")?.dataset.sagaSound ??
        null
      );
    };

    const over = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      point(keyOf(event.target));
      const control = event.target.closest("a, button, summary");
      if (control && control !== lastHover) blip("hover");
      lastHover = control;
    };
    const click = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("a, button, summary")) blip("select");
      // En la pantalla de idioma no: detrás viene la intro
      if (!state.waiting || event.target.closest("dialog[open]")) return;
      if (state.clip) void state.clip.play().catch(() => {});
      else state.youtube?.play();
    };
    const custom = (event: Event) => {
      const next = (event as CustomEvent<string | null>).detail;
      window.clearTimeout(timer.current);
      if (next && other(next)) play.current(next);
    };

    // Mientras suena la intro de Valve, la música se calla y luego sigue
    const intro = (event: Event) => {
      state.hold = (event as CustomEvent<boolean>).detail;
      if (state.hold) {
        state.clip?.pause();
        state.youtube?.pause();
      } else if (state.clip) void state.clip.play().catch(() => {});
      else state.youtube?.play();
    };

    window.addEventListener(INTRO_EVENT, intro);
    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", over);
    document.addEventListener("click", click, true);
    window.addEventListener(SAGA_HOVER_EVENT, custom);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener(INTRO_EVENT, intro);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", over);
      document.removeEventListener("click", click, true);
      window.removeEventListener(SAGA_HOVER_EVENT, custom);
      state.clip?.pause();
      state.clip = null;
      state.youtube = null;
      state.key = null;
      state.track = null;
      stop();
    };
  }, [enabled]);

  const label = enabled ? t("Silenciar") : t("Activar sonido");

  return (
    <section
      className={`${styles["saga-audio"]} ${playing && enabled ? styles["saga-audio--playing"] : ""}`}
      aria-label={t("Música")}
    >
      {/* El reproductor de YouTube suena sin verse */}
      <div className={styles["saga-audio__video"]} aria-hidden="true" inert>
        <div ref={frame} />
      </div>
      <button
        type="button"
        className={styles["saga-audio__mute"]}
        aria-label={label}
        title={label}
        onClick={() => {
          if (enabled) {
            setNow(null);
            setPlaying(false);
          }
          writeSound(!enabled);
        }}
      >
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <g className={styles["saga-audio__wheel"]}>
            <circle cx="24" cy="24" r="19" />
            {[0, 72, 144, 216, 288].map((angle) => (
              <line
                key={angle}
                x1="24"
                y1="24"
                x2="24"
                y2="6"
                transform={`rotate(${angle} 24 24)`}
              />
            ))}
          </g>
          {!enabled && (
            <line
              className={styles["saga-audio__slash"]}
              x1="8"
              y1="40"
              x2="40"
              y2="8"
            />
          )}
        </svg>
      </button>
      {enabled && now && (
        <div className={styles["saga-audio__info"]}>
          <span className={styles["saga-audio__bars"]} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p className={styles["saga-audio__name"]} role="status">
            <small>{musicName(now.key)}</small>
            {now.track.title}
          </p>
          <button
            type="button"
            className={styles["saga-audio__next"]}
            aria-label={t("Siguiente")}
            title={t("Siguiente")}
            onClick={() => play.current(now.key)}
          >
            ⏭
          </button>
        </div>
      )}
    </section>
  );
}
