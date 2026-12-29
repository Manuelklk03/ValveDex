"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/lib/i18n/client";
import { localePath, stripLocale, type Locale } from "@/lib/i18n/translate";
import styles from "./language-picker.module.css";

const KEY = "valvedex-lang";
const names: Record<Locale, string> = { es: "Español", en: "English" };

function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    // Sin almacenamiento no se puede recordar: no se pregunta en cada página
    return "es";
  }
}

// Guarda la elección y, si hace falta, carga la misma página en ese idioma
function choose(locale: Locale, current: Locale) {
  try {
    localStorage.setItem(KEY, locale);
  } catch {}
  if (locale === current) return;
  const { pathname, search, hash } = window.location;
  window.location.assign(
    localePath(locale, stripLocale(pathname)) + search + hash,
  );
}

// Selector de la cabecera y pregunta de la primera visita
export function LanguagePicker() {
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const other: Locale = locale === "es" ? "en" : "es";

  useEffect(() => {
    const saved = readChoice();
    if (!saved) dialog.current?.showModal();
    // Quien eligió inglés y llega por una dirección sin prefijo ve la versión inglesa. Un enlace /en se respeta
    else if (saved === "en" && locale === "es") choose("en", locale);
  }, [locale]);

  return (
    <>
      <button
        type="button"
        className={styles["language-picker"]}
        lang={other}
        aria-label={names[other]}
        onClick={() => choose(other, locale)}
      >
        {other.toUpperCase()}
      </button>
      <dialog
        ref={dialog}
        className={styles["language-picker__dialog"]}
        aria-labelledby="language-title"
        // Escape equivale a quedarse con el idioma que se está viendo
        onCancel={() => choose(locale, locale)}
      >
        <h2 id="language-title" className={styles["language-picker__title"]}>
          <span lang="es">Elige idioma</span> ·{" "}
          <span lang="en">Choose language</span>
        </h2>
        <div className={styles["language-picker__options"]}>
          {(["es", "en"] as const).map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              className={styles["language-picker__option"]}
              onClick={() => {
                dialog.current?.close();
                choose(option, locale);
              }}
            >
              {names[option]}
            </button>
          ))}
        </div>
      </dialog>
    </>
  );
}
