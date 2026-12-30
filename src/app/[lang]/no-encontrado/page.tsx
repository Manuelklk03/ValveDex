import { notFound } from "next/navigation";

// Cualquier dirección sin página llega aquí (ver `rewrites` en next.config.ts) y enseña el 404 de ValveDex en su
// idioma, no el genérico de Next.js. Es una ruta fija: un parámetro libre rompía el prerenderizado
// Solo lanza el 404: no hay nada que validar como navegación instantánea (Next lo marcaba como error en desarrollo)
export const instant = false;

export default function UnknownPage() {
  notFound();
}
