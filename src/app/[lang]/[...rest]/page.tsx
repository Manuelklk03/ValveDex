import { notFound } from "next/navigation";

// Cualquier dirección sin página enseña el 404 de ValveDex, en su idioma, y no el genérico de Next.js
// Solo existe para responder 404: no hay navegación instantánea que validar
export const instant = false;

export function generateStaticParams() {
  return [{ rest: ["404"] }];
}

export default function UnknownPage() {
  notFound();
}
