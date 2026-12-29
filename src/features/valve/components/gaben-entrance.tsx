"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  useSyncExternalStore,
} from "react";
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

// Gemas del aro y bolas de las puntas
const GEMS = [
  { x: 52, color: "url(#gaben-ruby)" },
  { x: 80, color: "url(#gaben-sapphire)" },
  { x: 110, color: "url(#gaben-emerald)" },
  { x: 140, color: "url(#gaben-sapphire)" },
  { x: 168, color: "url(#gaben-ruby)" },
];
const PEARLS = [
  [22, 46],
  [64, 30],
  [156, 30],
  [198, 46],
];
const SPARKS = [
  [30, 30],
  [176, 62],
  [96, 6],
];

// Corona real dibujada: terciopelo, arcos, puntas con flores de lis, aro con gemas y ribete de armiño
function Crown() {
  return (
    <svg
      className={styles["gaben-entrance__crown"]}
      viewBox="0 0 220 170"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gaben-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a4b06" />
          <stop offset="0.22" stopColor="#f6c845" />
          <stop offset="0.38" stopColor="#fff3b8" />
          <stop offset="0.55" stopColor="#d99a1b" />
          <stop offset="0.78" stopColor="#ffdf70" />
          <stop offset="1" stopColor="#6d4204" />
        </linearGradient>
        <radialGradient id="gaben-velvet" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d52b3f" />
          <stop offset="1" stopColor="#4d0613" />
        </radialGradient>
        {[
          ["gaben-ruby", "#ff8b9a", "#8d0018"],
          ["gaben-sapphire", "#9cc4ff", "#0b2a86"],
          ["gaben-emerald", "#9ff0c4", "#05603a"],
          ["gaben-pearl", "#ffffff", "#b9ad97"],
        ].map(([id, light, dark]) => (
          <radialGradient key={id} id={id} cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
      </defs>
      <path
        d="M34 118C28 62 66 40 110 40s82 22 76 78Z"
        fill="url(#gaben-velvet)"
      />
      <g fill="none" stroke="url(#gaben-gold)" strokeWidth="9">
        <path d="M36 118C40 66 76 38 110 38s70 28 74 80" />
        <path d="M110 38v74" />
      </g>
      <path
        d="M24 126 20 52c10 6 24 22 30 40 2-22 6-44 14-58 10 12 16 34 20 56 6-24 16-40 26-48 10 8 20 24 26 48 4-22 10-44 20-56 8 14 12 36 14 58 6-18 20-34 30-40l-4 74Z"
        fill="url(#gaben-gold)"
        stroke="#5c3803"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Remate: orbe y cruz */}
      <g fill="url(#gaben-gold)" stroke="#5c3803" strokeWidth="2">
        <circle cx="110" cy="30" r="11" />
        <path d="M106 2h8v8h8v8h-8v8h-8v-8h-8v-8h8Z" />
      </g>
      {PEARLS.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" fill="url(#gaben-pearl)" />
      ))}
      <rect
        x="22"
        y="112"
        width="176"
        height="30"
        rx="6"
        fill="url(#gaben-gold)"
        stroke="#5c3803"
        strokeWidth="2.5"
      />
      {GEMS.map((gem, i) => (
        <ellipse
          key={gem.x}
          cx={gem.x}
          cy="127"
          rx={i === 2 ? 12 : 8}
          ry={i === 2 ? 10 : 8}
          fill={gem.color}
          stroke="#fff0b0"
          strokeWidth="2.5"
        />
      ))}
      {/* Armiño */}
      <rect x="14" y="140" width="192" height="24" rx="12" fill="#f6f1e6" />
      {[30, 55, 81, 110, 139, 165, 190].map((x) => (
        <path key={x} d={`M${x} 146l4 12h-8Z`} fill="#1a1713" />
      ))}
      {SPARKS.map(([x, y], i) => (
        <path
          key={x}
          className={styles["gaben-entrance__spark"]}
          style={{ animationDelay: `${i * 0.6}s` }}
          d={`M${x} ${y - 11}l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z`}
          fill="#fff"
        />
      ))}
    </svg>
  );
}

type GabenEntranceProps = {
  labels: { listen: string; source: string };
  children: ReactNode;
};

// La ficha de Gabe Newell entra a lo grande: llueven billetes y ofertas, le cae una corona de vez en cuando y se presenta
export function GabenEntrance({ labels, children }: GabenEntranceProps) {
  const [raining, setRaining] = useState(false);
  const voice = useRef<HTMLAudioElement | null>(null);
  // Silenciado no hay voz: tampoco se ofrece el botón
  const sound = useSyncExternalStore(subscribeSound, readSound, () => false);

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
        <Crown />
      </div>
      {sound && (
        <button
          type="button"
          className={styles["gaben-entrance__listen"]}
          onClick={() => speak.current()}
        >
          {labels.listen}
        </button>
      )}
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
