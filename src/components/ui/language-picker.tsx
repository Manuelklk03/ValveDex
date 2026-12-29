"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/client";
import { localePath, stripLocale, type Locale } from "@/lib/i18n/translate";
import { ValveIntro, rememberIntro } from "./valve-intro";
import { ValveWheel } from "./valve-wheel";
import styles from "./language-picker.module.css";

const KEY = "valvedex-lang";
// Lo que tarda la pantalla de idioma en irse a negro (igual que en el CSS)
const FADE = 900;
const names: Record<Locale, string> = { es: "Español", en: "English" };

function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    // Sin almacenamiento no se puede recordar: no se pregunta en cada página
    return "es";
  }
}

function saveChoice(locale: Locale) {
  try {
    localStorage.setItem(KEY, locale);
  } catch {}
}

// Carga la misma página en el otro idioma, si hace falta
function go(locale: Locale, current: Locale) {
  if (locale === current) return;
  const { pathname, search, hash } = window.location;
  window.location.assign(
    localePath(locale, stripLocale(pathname)) + search + hash,
  );
}

// Primera visita: preguntar, fundido a negro, intro de Valve y la página
type Step = { name: "ask" } | { name: "fade" | "intro"; locale: Locale };

// Selector de la cabecera y pantalla de idioma de la primera visita
export function LanguagePicker() {
  const locale = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>({ name: "ask" });
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  const other: Locale = locale === "es" ? "en" : "es";

  useEffect(() => {
    const saved = readChoice();
    if (!saved) dialog.current?.showModal();
    // Quien eligió inglés y llega por una dirección sin prefijo ve la versión inglesa. Un enlace /en se respeta
    else if (saved === "en" && locale === "es") go("en", locale);
  }, [locale]);

  function finish(chosen: Locale) {
    rememberIntro();
    dialog.current?.close();
    setStep({ name: "ask" });
    go(chosen, locale);
  }

  function pick(chosen: Locale) {
    saveChoice(chosen);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return finish(chosen);
    setStep({ name: "fade", locale: chosen });
    timer.current = window.setTimeout(
      () => setStep({ name: "intro", locale: chosen }),
      FADE,
    );
  }

  return (
    <>
      <button
        type="button"
        className={styles["language-picker"]}
        lang={other}
        aria-label={names[other]}
        onClick={() => {
          saveChoice(other);
          go(other, locale);
        }}
      >
        {other.toUpperCase()}
      </button>
      <dialog
        ref={dialog}
        className={`${styles["language-picker__screen"]} ${step.name !== "ask" ? styles["language-picker__screen--leaving"] : ""}`}
        aria-labelledby="language-title"
        // Escape equivale a quedarse con el idioma que se está viendo; durante la intro, la salta
        onCancel={(event) => {
          event.preventDefault();
          if (step.name !== "ask") return;
          saveChoice(locale);
          dialog.current?.close();
        }}
      >
        <div className={styles["language-picker__content"]}>
          <ValveWheel className={styles["language-picker__wheel"]} />
          <p className={styles["language-picker__brand"]}>ValveDex</p>
          <h2 id="language-title" className={styles["language-picker__title"]}>
            <span lang="es">Elige idioma</span>
            <span lang="en">Choose language</span>
          </h2>
          <div className={styles["language-picker__options"]}>
            {(["es", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                lang={option}
                className={styles["language-picker__option"]}
                disabled={step.name !== "ask"}
                onClick={() => pick(option)}
              >
                <span aria-hidden="true">{option.toUpperCase()}</span>
                {names[option]}
              </button>
            ))}
          </div>
        </div>
        {step.name === "intro" && (
          <ValveIntro onDone={() => finish(step.locale)} />
        )}
      </dialog>
    </>
  );
}
