import { notFound } from "next/navigation";

// Cualquier dirección sin página llega aquí (ver `rewrites` en next.config.ts) y enseña el 404 de ValveDex en su
// idioma, no el genérico de Next.js. Es una ruta fija: un parámetro libre rompía el prerenderizado
export default function UnknownPage() {
  notFound();
}
