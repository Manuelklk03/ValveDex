import { notFound } from "next/navigation";

// Cualquier dirección sin página enseña el 404 de ValveDex, en su idioma, y no el genérico de Next.js
export function generateStaticParams() {
  return [{ rest: ["404"] }];
}

export default function UnknownPage() {
  notFound();
}
