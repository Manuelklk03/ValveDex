"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import styles from "./cover-dive.module.css";

// Tamaño real al que se pinta la carátula: se reduce para verla y no se amplía desde pequeña (saldría borrosa)
const WIDTH = 600;
const HEIGHT = 900;

// Entrar en un juego «a través» de su carátula: al pulsar un enlace con `data-cover`, la portada crece desde el punto
// pulsado hasta llenar la pantalla y se desvanece sobre la página del juego. Con «reducir movimiento» no hace nada.
export function CoverDive() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);
  const run = useRef(0);
  const heading = useRef("");
  const failsafe = useRef<number | undefined>(undefined);

  const release = useCallback(() => {
    const element = root.current;
    if (!element || !busy.current) return;
    busy.current = false;
    run.current += 1;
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
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      // El último clic manda: ir a otro sitio durante la entrada la cancela
      const other = (event.target as Element).closest<HTMLAnchorElement>(
        "a[href]",
      );
      if (other && `${other.pathname}${other.search}` !== heading.current)
        release();
      // Un enlace externo, a otra pestaña o de descarga sigue su curso normal
      if (
        link &&
        (link.origin !== window.location.origin ||
          (link.target && link.target !== "_self") ||
          link.hasAttribute("download"))
      )
        return;
      if (!link || !cover || !element) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      if (busy.current) return;
      busy.current = true;
      heading.current = `${link.pathname}${link.search}`;
      const id = ++run.current;
      const start = window.location.href;

      const rect = link.getBoundingClientRect();
      // Con teclado no hay puntero reciente: la portada sale del propio enlace
      const from =
        point && event.timeStamp - point.at < 800
          ? point
          : { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
      const create = <K extends keyof HTMLElementTagNameMap>(
        tag: K,
        name: string,
      ) => {
        const node = document.createElement(tag);
        node.className = styles[name];
        return node;
      };
      const shade = create("div", "cover-dive__shade");
      const card = create("div", "cover-dive__card");
      const image = create("img", "cover-dive__image");
      image.src = cover;
      image.alt = "";
      const shine = create("span", "cover-dive__shine");
      const title = create("p", "cover-dive__title");
      title.textContent = link.dataset.elevatorTitle ?? "";
      card.append(image, shine);
      element.getAnimations().forEach((animation) => animation.cancel());
      element.replaceChildren(shade, card, title);

      const { innerWidth: vw, innerHeight: vh } = window;
      const poster = Math.min((vh * 0.68) / HEIGHT, (vw * 0.8) / WIDTH);
      const full = Math.max(vw / WIDTH, vh / HEIGHT) * 1.7;
      const place = (x: number, y: number, size: number, turn = 0) =>
        `translate(${x - WIDTH / 2}px, ${y - HEIGHT / 2}px) perspective(900px) rotateY(${turn}deg) scale(${size})`;
      const centre = (size: number) => place(vw / 2, vh / 2, size);
      const total = 1600;
      shade.animate({ opacity: [0, 1] }, { duration: 320, fill: "forwards" });
      // Sale del cajón girando, se planta en el centro para que se vea la portada y después se entra en ella
      const flight = card.animate(
        [
          {
            transform: place(from.x, from.y, 0.2, -55),
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          },
          { transform: centre(poster), offset: 0.34 },
          {
            transform: centre(poster * 1.04),
            offset: 0.68,
            easing: "cubic-bezier(0.7, 0, 0.9, 0.5)",
          },
          { transform: centre(full) },
        ],
        { duration: total, fill: "forwards" },
      );
      image.animate(
        [
          { filter: "brightness(1) blur(0)" },
          { filter: "brightness(1) blur(0)", offset: 0.82 },
          { filter: "brightness(1.4) blur(2px)" },
        ],
        { duration: total, fill: "forwards" },
      );
      // El reflejo que cruza la caja mientras está quieta
      shine.animate(
        { transform: ["translateX(-130%)", "translateX(130%)"] },
        { duration: 500, delay: total * 0.34, fill: "both" },
      );
      title.animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none", offset: 0.45 },
          { opacity: 1, offset: 0.62 },
          { opacity: 0 },
        ],
        { duration: total * 0.82, delay: total * 0.18, fill: "both" },
      );
      const href = `${link.pathname}${link.search}`;
      flight.finished
        .then(() => {
          if (run.current === id && window.location.href === start)
            router.push(href);
        })
        .catch(() => undefined);
      failsafe.current = window.setTimeout(release, 4000);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    // En captura: antes de que el enlace de Next.js navegue
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", release);
    return () => {
      window.removeEventListener("popstate", release);
      window.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(failsafe.current);
    };
  }, [router, release]);

  return <div ref={root} className={styles["cover-dive"]} aria-hidden="true" />;
}
