"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import styles from "./cover-dive.module.css";

const WIDTH = 150;
const HEIGHT = 225;

// Entrar en un juego «a través» de su carátula: al pulsar un enlace con `data-cover`, la portada crece desde el punto
// pulsado hasta llenar la pantalla y se desvanece sobre la página del juego. Con «reducir movimiento» no hace nada.
export function CoverDive() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);
  const failsafe = useRef<number | undefined>(undefined);

  const release = useCallback(() => {
    const element = root.current;
    if (!element || !busy.current) return;
    busy.current = false;
    window.clearTimeout(failsafe.current);
    element
      .animate({ opacity: [1, 0] }, { duration: 380, fill: "forwards" })
      .finished.then(() => element.replaceChildren())
      .catch(() => undefined);
  }, []);

  // La página nueva ha llegado (o se ha vuelto atrás): se descubre
  useEffect(() => {
    release();
  }, [pathname, release]);

  useEffect(() => {
    // Las portadas del archivero se pulsan en la escena 3D, que después activa el enlace: se recuerda dónde fue
    let point: { x: number; y: number; at: number } | undefined;
    const onPointerDown = (event: PointerEvent) => {
      point = { x: event.clientX, y: event.clientY, at: event.timeStamp };
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[data-cover]",
      );
      const element = root.current;
      const cover = link?.dataset.cover;
      if (!link || !cover || !element) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (busy.current) return;
      busy.current = true;

      const rect = link.getBoundingClientRect();
      // Con teclado no hay puntero reciente: la portada sale del propio enlace
      const from =
        point && event.timeStamp - point.at < 800
          ? point
          : { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      const image = document.createElement("img");
      image.src = cover;
      image.alt = "";
      image.className = styles["cover-dive__image"];
      element.getAnimations().forEach((animation) => animation.cancel());
      element.replaceChildren(image);
      const scale =
        Math.max(window.innerWidth / WIDTH, window.innerHeight / HEIGHT) * 1.1;
      const place = (x: number, y: number, size: number) =>
        `translate(${x - WIDTH / 2}px, ${y - HEIGHT / 2}px) scale(${size})`;
      const href = `${link.pathname}${link.search}`;
      image
        .animate(
          {
            transform: [
              place(from.x, from.y, 1),
              place(window.innerWidth / 2, window.innerHeight / 2, scale),
            ],
          },
          {
            duration: 620,
            easing: "cubic-bezier(0.6, 0, 0.8, 0.4)",
            fill: "forwards",
          },
        )
        .finished.then(() => router.push(href))
        .catch(() => undefined);
      failsafe.current = window.setTimeout(release, 4000);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    // En captura: antes de que el enlace de Next.js navegue
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(failsafe.current);
    };
  }, [router, release]);

  return <div ref={root} className={styles["cover-dive"]} aria-hidden="true" />;
}
