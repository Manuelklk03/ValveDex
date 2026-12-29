"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import styles from "./room-dive.module.css";

// Evento para entrar desde un objeto 3D que no es un enlace (los expedientes de la pared de personas)
export const ROOM_DIVE_EVENT = "valvedex:room-dive";
export type RoomDiveDetail = {
  room: string;
  href: string;
  title: string;
  // Época de Steam que se está viendo al entrar
  era?: string;
  // Cajones de la entrada a los universos: nombre y color de cada saga
  drawers?: [name: string, accent: string][];
};

const IN = "cubic-bezier(0.7, 0, 0.9, 0.5)";
const OUT = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// La cámara de la escena se acerca al objeto de la sala y, ya encima, su material llena la pantalla (cada uno a
// su manera). Ninguna enseña cartel
const PORTALS: Record<string, Keyframe[]> = {
  // El archivero se abre: cinco cajones, uno por saga, cubren la pantalla
  universes: [{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1 }],
  // El pergamino se desenrolla hasta los bordes
  history: [
    { clipPath: "inset(50% 32% 50% 32%)", opacity: 0 },
    { clipPath: "inset(12% 30% 12% 30%)", opacity: 1, offset: 0.35 },
    { clipPath: "inset(0)", opacity: 1 },
  ],
  // El monitor se enciende: una raya que se abre
  steam: [
    { clipPath: "inset(49.6% 45% 49.6% 45%)", filter: "brightness(4)" },
    {
      clipPath: "inset(49.6% 0 49.6% 0)",
      filter: "brightness(3)",
      offset: 0.4,
    },
    { clipPath: "inset(0)", filter: "brightness(1)" },
  ],
  // El plano técnico se traza desde el aparato hacia fuera
  hardware: [
    { clipPath: "circle(0% at 50% 50%)" },
    { clipPath: "circle(75%)" },
  ],
  // El fogonazo de la foto de la acreditación
  people: [
    { opacity: 0, filter: "brightness(6)" },
    { opacity: 1, filter: "brightness(4)", offset: 0.3 },
    { opacity: 1, filter: "brightness(1)" },
  ],
};
// Cuándo empieza a llenar la pantalla: la cámara ya está casi dentro
const PORTAL_AT = 620;
const PORTAL_TIME = 560;

// Entrada «a través» del objeto de una sala de la portada: al pulsar un enlace con `data-dive="<sala>"` su material
// llena la pantalla y se desvanece sobre la página. Con «reducir movimiento»
// no hace nada.
export function RoomDive() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);
  // Cada entrada tiene su número: si se cancela, la que termina tarde ya no navega
  const run = useRef(0);
  // Destino de la entrada en curso: un clic a otro sitio la sustituye
  const heading = useRef("");
  const failsafe = useRef<number | undefined>(undefined);

  const release = useCallback(() => {
    const element = root.current;
    if (!element || !busy.current) return;
    busy.current = false;
    run.current += 1;
    delete document.documentElement.dataset.diving;
    // Al descubrir la página se atraviesa el material, no solo se apaga
    element
      .querySelector(`.${styles["room-dive__portal"]}`)
      ?.animate({ scale: [1, 1.25] }, { duration: 420, fill: "forwards" });
    window.clearTimeout(failsafe.current);
    // Si durante el desvanecimiento empieza otra entrada, esta salida no debe borrar la nueva
    const leaving = element.firstChild;
    element
      .animate({ opacity: [1, 0] }, { duration: 420, fill: "forwards" })
      .finished.then(() => {
        if (element.firstChild === leaving) element.replaceChildren();
      })
      .catch(() => undefined);
  }, []);

  // La página nueva ha llegado (o se ha vuelto atrás): se descubre
  useEffect(() => {
    release();
  }, [pathname, release]);

  useEffect(() => {
    const reduced = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function dive({ room, href, era, drawers }: RoomDiveDetail) {
      const element = root.current;
      const portal = PORTALS[room];
      if (!element || !portal || busy.current) return;
      busy.current = true;
      heading.current = href;
      const id = ++run.current;
      const start = window.location.href;
      const create = (name: string) => {
        const node = document.createElement("div");
        node.className = styles[name];
        return node;
      };
      const go = () => {
        // Otra navegación hecha mientras tanto manda
        if (run.current === id && window.location.href === start)
          router.push(href);
      };
      // El texto de la portada se aparta para que solo quede la escena
      document.documentElement.dataset.diving = room;
      const surface = create("room-dive__portal");
      surface.classList.add(styles[`room-dive__card--${room}`]);
      if (room === "steam" && era)
        surface.classList.add(styles[`room-dive__card--${era}`]);
      element.getAnimations().forEach((animation) => animation.cancel());
      element.replaceChildren(surface);
      const fills = [
        surface.animate(portal, {
          delay: PORTAL_AT,
          duration: PORTAL_TIME,
          easing: IN,
          fill: "both",
        }),
      ];
      for (const [index, [name, accent]] of (drawers ?? []).entries()) {
        const drawer = create("room-dive__drawer");
        drawer.style.setProperty("--saga", accent);
        drawer.textContent = name;
        surface.append(drawer);
        // Cada cajón entra desde un lado, uno detrás de otro
        fills.push(
          drawer.animate(
            { translate: [index % 2 ? "100%" : "-100%", "0%"] },
            {
              delay: PORTAL_AT + index * 90,
              duration: 420,
              easing: OUT,
              fill: "both",
            },
          ),
        );
      }
      Promise.all(fills.map((fill) => fill.finished))
        .then(go)
        .catch(() => undefined);
      failsafe.current = window.setTimeout(release, 4000);
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const link = target.closest<HTMLAnchorElement>("a[data-dive]");
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      // El último clic manda: ir a otro sitio durante la entrada la cancela
      const other = target.closest<HTMLAnchorElement>("a[href]");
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
      if (!link || reduced()) return;
      // Una sala sin animación propia navega como cualquier enlace
      const room = link.dataset.dive ?? "";
      if (!PORTALS[room]) return;
      // Un segundo clic durante la entrada se ignora
      event.preventDefault();
      dive({
        room,
        href: `${link.pathname}${link.search}`,
        title: link.dataset.diveTitle ?? "",
        drawers: JSON.parse(link.dataset.diveDrawers ?? "[]"),
        era: link.dataset.diveEra,
      });
    };
    const onRequest = (event: Event) => {
      const detail = (event as CustomEvent<RoomDiveDetail>).detail;
      if (detail.href !== heading.current) release();
      if (reduced()) router.push(detail.href);
      else dive(detail);
    };
    window.addEventListener(ROOM_DIVE_EVENT, onRequest);
    window.addEventListener("popstate", release);
    // En captura: antes de que el enlace de Next.js navegue
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener(ROOM_DIVE_EVENT, onRequest);
      window.removeEventListener("popstate", release);
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(failsafe.current);
      delete document.documentElement.dataset.diving;
    };
  }, [router, release]);

  return <div ref={root} className={styles["room-dive"]} aria-hidden="true" />;
}
