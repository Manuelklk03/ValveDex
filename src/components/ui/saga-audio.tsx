"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sagaMusic } from "@/data/saga-music";
import { SAGA_HOVER_EVENT, sagaFromTarget } from "@/lib/saga-sound";
import { useT } from "@/lib/i18n/client";
import styles from "./saga-audio.module.css";

const KEY = "valvedex-sound";
const DELAY = 450;
const VOLUME = 0.5;
const FADE = 600;

// Preferencia de sonido: apagado de serie. Si el navegador no deja guardar, vale para esta visita
let memory = false;
const listeners = new Set<() => void>();

function readEnabled() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return memory;
  }
}

function writeEnabled(value: boolean) {
  memory = value;
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {}
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Sube o baja el volumen poco a poco; al llegar a cero, para
const fading = new WeakMap<HTMLAudioElement, number>();
function fade(audio: HTMLAudioElement, to: number) {
  cancelAnimationFrame(fading.get(audio) ?? 0);
  const from = audio.volume;
  const start = performance.now();
  const step = (now: number) => {
    // El primer fotograma puede llevar una marca anterior a start
    const t = Math.max(0, Math.min(1, (now - start) / FADE));
    audio.volume = from + (to - from) * t;
    if (t < 1) fading.set(audio, requestAnimationFrame(step));
    else if (to === 0) audio.pause();
  };
  fading.set(audio, requestAnimationFrame(step));
}

// Toque corto y grave al señalar un universo, generado aquí (no es un sonido de los juegos)
let context: AudioContext | undefined;
function tick() {
  context ??= new AudioContext();
  if (context.state !== "running") return void context.resume();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = 180;
  gain.gain.setValueAtTime(0.08, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
  oscillator.connect(gain).connect(context.destination);
  oscillator.onended = () => gain.disconnect();
  oscillator.start();
  oscillator.stop(context.currentTime + 0.1);
}

export function SagaAudio() {
  const t = useT();
  const enabled = useSyncExternalStore(subscribe, readEnabled, () => false);
  const [saga, setSaga] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [full, setFull] = useState(false);
  const current = useRef<HTMLAudioElement | null>(null);
  const fullRef = useRef(false);
  // Pausa pedida con el botón: volver a señalar la misma saga no la deshace
  const held = useRef(false);

  useEffect(() => {
    fullRef.current = full;
  }, [full]);

  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    let pointed: string | null = null;
    let sounding: string | null = null;

    const play = (slug: string) => {
      // Con el tema completo abierto no se le pisa
      if (fullRef.current) return;
      const audio = current.current;
      if (sounding === slug && audio && (held.current || !audio.paused)) return;
      held.current = false;
      if (audio) fade(audio, 0);
      const next = new Audio(sagaMusic[slug].clip);
      next.volume = 0;
      next.onplay = () => setPlaying(true);
      next.onpause = () => {
        if (current.current === next) setPlaying(false);
      };
      // El recorte acaba en seco: se baja antes de llegar al final
      next.ontimeupdate = () => {
        if (next.duration - next.currentTime < 1.5) {
          next.ontimeupdate = null;
          fade(next, 0);
        }
      };
      current.current = next;
      sounding = slug;
      setSaga(slug);
      // El navegador puede negarse hasta que haya un clic en la página
      next.play().then(
        () => {
          // Entre tanto se ha podido silenciar o señalar otra saga
          if (current.current === next) fade(next, VOLUME);
          else next.pause();
        },
        () => setPlaying(false),
      );
    };

    const point = (slug: string | null) => {
      if (slug === pointed) return;
      pointed = slug;
      window.clearTimeout(timer);
      if (!slug) return;
      tick();
      timer = window.setTimeout(() => play(slug), DELAY);
    };

    const sagaOf = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      const marked = target.closest<HTMLElement>("[data-saga-sound]");
      return sagaFromTarget(
        marked?.dataset.sagaSound,
        target.closest("a")?.pathname,
      );
    };

    const over = (event: Event) => point(sagaOf(event.target));
    const click = (event: Event) => {
      const slug = sagaOf(event.target);
      if (!slug) return;
      window.clearTimeout(timer);
      play(slug);
    };
    const custom = (event: Event) =>
      point((event as CustomEvent<string | null>).detail);

    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", over);
    document.addEventListener("click", click, true);
    window.addEventListener(SAGA_HOVER_EVENT, custom);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", over);
      document.removeEventListener("click", click, true);
      window.removeEventListener(SAGA_HOVER_EVENT, custom);
      const last = current.current;
      current.current = null;
      if (last) fade(last, 0);
    };
  }, [enabled]);

  const music = saga ? sagaMusic[saga] : undefined;

  const toggle = () => {
    const audio = current.current;
    if (!audio) return;
    held.current = !audio.paused;
    cancelAnimationFrame(fading.get(audio) ?? 0);
    if (!audio.paused) return audio.pause();
    audio.volume = VOLUME;
    void audio.play();
  };

  if (!enabled) {
    return (
      <div className={styles["saga-audio"]}>
        <button
          type="button"
          className={styles["saga-audio__button"]}
          onClick={() => writeEnabled(true)}
        >
          <span aria-hidden="true">♪ </span>
          {t("Activar sonido")}
        </button>
      </div>
    );
  }

  return (
    <section className={styles["saga-audio"]} aria-label={t("Música")}>
      {full && music?.youtube && (
        <iframe
          className={styles["saga-audio__video"]}
          src={`https://www.youtube-nocookie.com/embed/${music.youtube.id}?autoplay=1`}
          title={music.youtube.title}
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
      )}
      <div className={styles["saga-audio__bar"]}>
        <p className={styles["saga-audio__name"]} role="status">
          <span aria-hidden="true">♪ </span>
          {music?.name ?? t("Señala un universo")}
        </p>
        {music && !full && (
          <button
            type="button"
            className={styles["saga-audio__button"]}
            onClick={toggle}
          >
            {playing ? t("Pausar") : t("Oír")}
          </button>
        )}
        {music?.youtube && (
          <button
            type="button"
            className={styles["saga-audio__button"]}
            aria-expanded={full}
            onClick={() => {
              current.current?.pause();
              setFull(!full);
            }}
          >
            {full ? t("Cerrar vídeo") : t("En YouTube")}
          </button>
        )}
        <button
          type="button"
          className={styles["saga-audio__button"]}
          onClick={() => {
            setFull(false);
            setSaga(null);
            setPlaying(false);
            writeEnabled(false);
          }}
        >
          {t("Silenciar")}
        </button>
      </div>
    </section>
  );
}
