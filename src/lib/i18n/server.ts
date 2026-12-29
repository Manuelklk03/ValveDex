import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { createTranslator, isLocale, type Locale } from "./translate";

// Solo para componentes de servidor: el idioma sale de la carpeta app/[lang]
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !isLocale(value)) notFound();
  return value;
}

export async function getT() {
  return createTranslator(await getLocale());
}
