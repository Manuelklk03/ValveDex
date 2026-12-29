"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// La portada es el recorrido 3D, que mueve la cámara con el scroll del navegador; la muestra trae el suyo
const NATIVE = /^(\/(es|en))?(\/|\/muestra.*)?$/;

// Scroll suave con Lenis en las páginas interiores; los enlaces a anclas (#etapa) también se desplazan con suavidad
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (NATIVE.test(pathname)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: false,
      anchors: true,
      // Lo que tiene su propio scroll (listas, menús) se sigue desplazando por dentro
      allowNestedScroll: true,
      // En un visor 3D la rueda acerca el modelo y en un diálogo no se mueve la página de detrás
      prevent: (node) => node.matches("canvas, dialog, [role=dialog]"),
    });
    // Lenis avanza con el mismo reloj que GSAP para que ScrollTrigger no vaya desfasado
    const update = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      // lagSmoothing es global: se devuelven los valores por defecto de GSAP al salir
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [pathname]);

  return null;
}
