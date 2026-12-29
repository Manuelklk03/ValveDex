"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { INTRO_EVENT } from "@/components/ui/valve-intro";
import { readSound, subscribeSound } from "@/lib/sound-preference";
import styles from "./gaben-entrance.module.css";

const DISCOUNTS = ["-90%", "-75%", "-85%", "-50%", "-66%"];
// Lo que cae al entrar: uno de cada tres es una oferta; posiciones fijas, sin azar
const DROPS = Array.from({ length: 42 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 7) % 20) / 8,
  time: 2.6 + ((i * 11) % 9) / 5,
  turn: ((i * 53) % 90) - 45,
  offer: i % 3 === 0 ? DISCOUNTS[(i / 3) % DISCOUNTS.length] : null,
}));
const RAIN = 6500;

type GabenEntranceProps = {
  labels: { listen: string; source: string };
  children: ReactNode;
};

// La ficha de Gabe Newell entra a lo grande: llueven billetes y ofertas, le cae una corona de vez en cuando y se presenta
export function GabenEntrance({ labels, children }: GabenEntranceProps) {
  const [raining, setRaining] = useState(false);
  const voice = useRef<HTMLAudioElement | null>(null);

  const speak = useRef(() => {
    const clip = voice.current;
    if (!clip) return;
    clip.currentTime = 0;
    setRaining(true);
    void clip.play().catch(() => {});
  });

  useEffect(() => {
    const clip = new Audio("/audio/gaben.mp3");
    // Mientras habla, la música se calla
    const quiet = (on: boolean) =>
      window.dispatchEvent(new CustomEvent(INTRO_EVENT, { detail: on }));
    clip.onplay = () => quiet(true);
    clip.onpause = () => quiet(false);
    voice.current = clip;
    // El botón de silenciar también le calla
    const unsubscribe = subscribeSound(() => {
      if (!readSound()) clip.pause();
    });

    // Si el navegador no deja sonar al llegar, habla con el primer clic
    const retry = () => {
      if (clip.paused && clip.currentTime === 0 && readSound()) speak.current();
    };
    const id = window.setTimeout(() => {
      setRaining(true);
      if (readSound()) void clip.play().catch(() => {});
    }, 400);
    window.addEventListener("pointerdown", retry, { once: true });
    return () => {
      window.clearTimeout(id);
      unsubscribe();
      window.removeEventListener("pointerdown", retry);
      clip.pause();
      voice.current = null;
    };
  }, []);

  useEffect(() => {
    if (!raining) return;
    const id = window.setTimeout(() => setRaining(false), RAIN);
    return () => window.clearTimeout(id);
  }, [raining]);

  return (
    <div className={styles["gaben-entrance"]}>
      <div className={styles["gaben-entrance__portrait"]}>
        {children}
        <svg
          className={styles["gaben-entrance__crown"]}
          viewBox="0 0 100 62"
          aria-hidden="true"
        >
          <path d="M6 54 2 12l25 20L50 4l23 28 25-20-4 42Z" />
          <rect x="6" y="50" width="88" height="10" rx="2" />
          <circle cx="2" cy="12" r="4" />
          <circle cx="50" cy="5" r="4" />
          <circle cx="98" cy="12" r="4" />
        </svg>
      </div>
      <button
        type="button"
        className={styles["gaben-entrance__listen"]}
        onClick={() => speak.current()}
      >
        {labels.listen}
      </button>
      <p className={styles["gaben-entrance__source"]}>{labels.source}</p>
      {raining &&
        createPortal(
          <div className={styles["gaben-entrance__rain"]} aria-hidden="true">
            {DROPS.map((drop, i) => (
              <span
                key={i}
                className={
                  drop.offer
                    ? styles["gaben-entrance__offer"]
                    : styles["gaben-entrance__bill"]
                }
                style={{
                  left: `${drop.left}%`,
                  animationDelay: `${drop.delay}s`,
                  animationDuration: `${drop.time}s`,
                  rotate: `${drop.turn}deg`,
                }}
              >
                {drop.offer ?? "$"}
              </span>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
