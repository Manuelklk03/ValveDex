import ui from "@/i18n/en/ui.json";
import catalog from "@/i18n/en/ui-catalog.json";
import games from "@/i18n/en/ui-games.json";
import pages from "@/i18n/en/ui-pages.json";

export const english: Record<string, string> = {
  ...ui,
  ...pages,
  ...games,
  ...catalog,
};

export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export type Translate = (
  text: string,
  values?: Record<string, string | number>,
) => string;

// El texto en español es la clave: si falta su inglés, se ve en español. `{nombre}` se sustituye por su valor
export function createTranslator(
  locale: Locale,
  dictionary: Record<string, string> = english,
): Translate {
  return (text, values) => {
    const found = locale === "en" ? (dictionary[text] ?? text) : text;
    if (!values) return found;
    return found.replace(/\{(\w+)\}/g, (match, key: string) =>
      String(values[key] ?? match),
    );
  };
}

// La dirección sin prefijo de idioma: «/en/valve» y «/es/valve» (el reescrito interno) son «/valve»
export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(es|en)(?=\/|$)/, "") || "/";
}

// El español no lleva prefijo; el inglés va en /en. Lo externo y las anclas se dejan como están
export function localePath(locale: Locale, href: string): string {
  if (locale === "es" || !href.startsWith("/") || href.startsWith("//"))
    return href;
  if (/^\/en(?=[/?#]|$)/.test(href)) return href;
  return href === "/" ? "/en" : `/en${href.replace(/^\/(?=[?#])/, "")}`;
}
