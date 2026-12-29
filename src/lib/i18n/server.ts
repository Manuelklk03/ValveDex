import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { createContentTranslator, translateDeep } from "./content";
import { isLocale, type Locale } from "./translate";

// Solo para componentes de servidor: el idioma sale de la carpeta app/[lang]
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!value || !isLocale(value)) notFound();
  return value;
}

export async function getT() {
  return createContentTranslator(await getLocale());
}

// Traduce los datos antes de pasarlos a un componente de navegador, que solo tiene el diccionario de la interfaz
export async function localize<T>(data: T): Promise<T> {
  return translateDeep(await getT(), data);
}
