"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { createYouTubePlayer } from "@/lib/youtube-player";
import styles from "./valve-intro.module.css";

// La intro en la que el hombre de la válvula gira la cabeza (la de Portal 2), desde YouTube. © Valve
const INTRO_ID = "dA0kR3SLJJc";
// Si YouTube no responde o retira el vídeo: el plano fijo que trae Team Fortress 2
const FALLBACK_SRC = "/videos/valve-intro.webm";
const PATIENCE = 6000;

// La intro solo se ve la primera vez de cada sesión
export const INTRO_SEEN_KEY = "valvedex-intro-seen";
// La música de fondo se calla mientras dura
export const INTRO_EVENT = "valvedex:intro";

export function rememberIntro() {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {
    // sin almacenamiento: se volverá a mostrar
  }
}

type ValveIntroProps = {
  onDone: () => void;
};

// Intro a pantalla completa. Suena (se abre por un clic del usuario, así que el navegador lo permite), se puede saltar
// con el botón o con Escape, retiene el foco mientras dura y bloquea el scroll
export function ValveIntro({ onDone }: ValveIntroProps) {
  const skip = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const t = useT();
  const [source, setSource] = useState<"youtube" | "local">("youtube");
  const [visible, setVisible] = useState(false);
  // La última versión de onDone, sin reiniciar los efectos cada vez que cambia
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    skip.current?.focus();
    // La página no se desplaza por debajo mientras suena la intro
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        done.current();
      }
      // El único control es «Saltar»: el foco no sale hacia la página de detrás
      if (event.key === "Tab") {
        event.preventDefault();
        skip.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    window.dispatchEvent(new CustomEvent(INTRO_EVENT, { detail: true }));
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      window.dispatchEvent(new CustomEvent(INTRO_EVENT, { detail: false }));
    };
  }, []);

  // Si el navegador no deja reproducir la copia local, se entra directamente
  useEffect(() => {
    if (source === "local") video.current?.play().catch(() => done.current());
  }, [source]);

  useEffect(() => {
    if (source !== "youtube" || !frame.current) return;
    let started = false;
    const timer = window.setTimeout(() => {
      if (!started) setSource("local");
    }, PATIENCE);
    const stop = createYouTubePlayer(
      frame.current,
      {
        ready: (player) => player.load(INTRO_ID),
        playing: (value) => {
          if (!value) return;
          started = true;
          setVisible(true);
        },
        // Un error antes de empezar pasa a la copia local; el final, a la página
        ended: () => (started ? done.current() : setSource("local")),
      },
      { controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
    );
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [source]);

  return (
    <div
      className={styles["valve-intro"]}
      role="dialog"
      aria-modal="true"
      aria-label={t("Introducción de Valve")}
    >
      {source === "youtube" ? (
        <div
          ref={frame}
          className={`${styles["valve-intro__screen"]} ${visible ? styles["valve-intro__screen--on"] : ""}`}
        />
      ) : (
        <video
          ref={video}
          className={styles["valve-intro__video"]}
          src={FALLBACK_SRC}
          playsInline
          onEnded={onDone}
          onError={onDone}
        />
      )}
      <button
        ref={skip}
        type="button"
        className={styles["valve-intro__skip"]}
        onClick={onDone}
      >
        {t("Saltar introducción")}
      </button>
    </div>
  );
}
