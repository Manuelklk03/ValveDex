"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/lib/i18n/client";
import styles from "./valve-intro.module.css";

// La intro de Portal 2 (DLC2), en la que el hombre de la válvula gira la cabeza, convertida desde el juego. © Valve
const SRC = "/videos/valve-intro.mp4";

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
  const video = useRef<HTMLVideoElement>(null);
  const t = useT();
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

  // Con sonido tras un clic; si el navegador no lo deja, en silencio, y si tampoco, se entra directamente
  useEffect(() => {
    const player = video.current;
    player?.play().catch(() => {
      player.muted = true;
      player.play().catch(() => done.current());
    });
  }, []);

  return (
    <div
      className={styles["valve-intro"]}
      role="dialog"
      aria-modal="true"
      aria-label={t("Introducción de Valve")}
    >
      <video
        ref={video}
        className={styles["valve-intro__video"]}
        src={SRC}
        playsInline
        preload="auto"
        onEnded={onDone}
        onError={onDone}
      />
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
