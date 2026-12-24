"use client";

import { useEffect, useRef } from "react";
import { getCursorState } from "./cursor-state";
import styles from "./game-cursor.module.css";

// Cursor dibujado por la página, para poder animarlo (el navegador no anima los archivos de cursor). Solo con ratón:
// en táctil no existe, y si el JavaScript no llega quedan los cursores fijos de globals.css
export function GameCursor() {
  const root = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const cursor = root.current;
    const image = icon.current;
    if (!cursor || !image || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    let frame = 0;
    let target: Element | null = null;

    // Qué dibujo y qué animación tocan; va en un fotograma aparte para leer lo que la escena 3D acaba de escribir
    function paint() {
      frame = 0;
      if (!cursor || !image || !target) return;
      const theme =
        target.closest<HTMLElement>("[data-universe]")?.dataset.universe ??
        "valve";
      const team =
        theme === "team-fortress"
          ? document.querySelector<HTMLElement>("[data-team-tint]")?.dataset
              .teamTint
          : undefined;
      const state = getCursorState(target, document.body.style.cursor);
      const name = `${theme}${team ? `-${team}` : ""}${state === "link" ? "-link" : ""}`;
      const src = `/cursors/${name}.svg`;
      if (image.getAttribute("src") !== src) image.setAttribute("src", src);
      cursor.dataset.theme = theme;
      cursor.dataset.state = state;
    }

    function handleMove(event: PointerEvent) {
      if (!cursor) return;
      // Con el dedo no hay puntero que dibujar (equipos con ratón y pantalla táctil)
      if (event.pointerType === "touch") return handleLeave();
      cursor.style.translate = `${event.clientX}px ${event.clientY}px`;
      cursor.dataset.visible = "true";
      target = event.target instanceof Element ? event.target : null;
      frame ||= requestAnimationFrame(paint);
    }
    function handleDown(event: PointerEvent) {
      if (cursor) cursor.dataset.down = "true";
      handleMove(event);
    }
    function handleUp(event: PointerEvent) {
      if (cursor) delete cursor.dataset.down;
      handleMove(event);
    }
    function handleLeave() {
      if (cursor) delete cursor.dataset.visible;
    }

    // Un diálogo modal se abre en la capa superior, a veces solo con el teclado: hay que volver a abrir el cursor
    // para que quede por encima
    const dialogs = new MutationObserver((changes) => {
      if (
        changes.some((change) => change.target instanceof HTMLDialogElement)
      ) {
        cursor.hidePopover();
        cursor.showPopover();
      }
    });
    dialogs.observe(document.body, {
      subtree: true,
      attributeFilter: ["open"],
    });

    cursor.showPopover();
    document.documentElement.classList.add("has-game-cursor");
    const options = { capture: true, passive: true };
    window.addEventListener("pointermove", handleMove, options);
    window.addEventListener("pointerdown", handleDown, options);
    window.addEventListener("pointerup", handleUp, options);
    window.addEventListener("pointercancel", handleUp, options);
    window.addEventListener("click", handleMove, options);
    document.documentElement.addEventListener("pointerleave", handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      dialogs.disconnect();
      cursor.hidePopover();
      document.documentElement.classList.remove("has-game-cursor");
      window.removeEventListener("pointermove", handleMove, options);
      window.removeEventListener("pointerdown", handleDown, options);
      window.removeEventListener("pointerup", handleUp, options);
      window.removeEventListener("pointercancel", handleUp, options);
      window.removeEventListener("click", handleMove, options);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return (
    <div
      ref={root}
      className={styles["game-cursor"]}
      popover="manual"
      aria-hidden="true"
    >
      {/* Un SVG de 32 px que cambia al vuelo: next/image no aporta nada aquí */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={icon}
        className={styles["game-cursor__icon"]}
        src="/cursors/valve.svg"
        alt=""
        width={32}
        height={32}
      />
    </div>
  );
}
