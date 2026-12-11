"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./world-rooms.module.css";

// El modelo 3D se descarga la primera vez que se activa la sala; después gira solo mientras está activa
const ModelSpinner = dynamic(() => import("@/components/ui/model-spinner"), {
  ssr: false,
});

// Protagonista 3D de una sala del hub: escucha el ratón y el foco de teclado de su sala (el <li> que la contiene)
// y muestra la pieza girando mientras esté activa. Un solo lienzo WebGL por sala y solo al activarla
export function RoomModel({ src }: { src: string }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [everActive, setEverActive] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  // El render plano solo se apaga cuando el modelo ya está cargado y encuadrado
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const room = anchor.current?.closest("li");
    if (!room) return;

    function activate() {
      setReduceMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      );
      setEverActive(true);
      setActive(true);
    }
    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") activate();
    };
    const onFocusIn = (event: FocusEvent) => {
      if ((event.target as HTMLElement).matches(":focus-visible")) activate();
    };
    const deactivate = () => {
      setActive(false);
      setReady(false);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!room.contains(event.relatedTarget as Node | null)) deactivate();
    };

    room.addEventListener("pointerenter", onPointerEnter);
    room.addEventListener("pointerleave", deactivate);
    room.addEventListener("focusin", onFocusIn);
    room.addEventListener("focusout", onFocusOut);
    return () => {
      room.removeEventListener("pointerenter", onPointerEnter);
      room.removeEventListener("pointerleave", deactivate);
      room.removeEventListener("focusin", onFocusIn);
      room.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <div
      ref={anchor}
      className={styles["world-room__model"]}
      data-ready={ready || undefined}
    >
      {active && everActive && (
        <ModelSpinner
          src={src}
          tilt={0.35}
          active={!reduceMotion}
          onReady={() => setReady(true)}
        />
      )}
    </div>
  );
}
