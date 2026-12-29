"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import styles from "./page.module.css";

const REPO = "https://github.com/Manuelklk03/ValveDex/issues/new";
const kinds = [
  "Dato equivocado",
  "Falta algo",
  "Idea o lore",
  "Fallo de la página",
] as const;

const query = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

type ContributeFormProps = {
  email?: string;
  games: string[];
};

// Parte de incidencia: no envía nada por sí solo, abre el correo o GitHub con el texto ya escrito
export function ContributeForm({ email, games }: ContributeFormProps) {
  const t = useT();
  const [kind, setKind] = useState<(typeof kinds)[number]>(kinds[0]);
  const [subject, setSubject] = useState("");
  const [detail, setDetail] = useState("");
  const [source, setSource] = useState("");

  const title = [t(kind), subject].filter(Boolean).join(": ");
  const body = [
    `${t("Juego o ficha")}: ${subject}`,
    `${t("Qué pasa")}:\n${detail}`,
    `${t("Fuente (enlace o dónde se ve en el juego)")}: ${source}`,
  ].join("\n\n");

  return (
    <form
      className={styles["contribute-form"]}
      onSubmit={(event) => event.preventDefault()}
    >
      <p className={styles["contribute-form__head"]}>
        <span>{t("Parte de incidencia")}</span>
        <span aria-hidden="true">VALVEDEX</span>
      </p>

      <fieldset className={styles["contribute-form__kinds"]}>
        <legend>{t("Qué quieres contar")}</legend>
        {kinds.map((option) => (
          <label key={option} className={styles["contribute-form__kind"]}>
            <input
              type="radio"
              name="kind"
              checked={kind === option}
              onChange={() => setKind(option)}
            />
            {t(option)}
          </label>
        ))}
      </fieldset>

      <label className={styles["contribute-form__field"]}>
        {t("Juego o ficha")}
        <input
          list="contribute-games"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />
        <datalist id="contribute-games">
          {games.map((game) => (
            <option key={game} value={game} />
          ))}
        </datalist>
      </label>
      <label className={styles["contribute-form__field"]}>
        {t("Qué pasa")}
        <textarea
          rows={5}
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
        />
      </label>
      <label className={styles["contribute-form__field"]}>
        {t("Fuente (enlace o dónde se ve en el juego)")}
        <input
          value={source}
          onChange={(event) => setSource(event.target.value)}
        />
      </label>

      <div className={styles["contribute-form__actions"]}>
        {email && (
          <a
            className={styles["contribute-form__action"]}
            href={`mailto:${email}?${query({ subject: `ValveDex · ${title}`, body })}`}
          >
            {t("Enviar por correo")}
          </a>
        )}
        <a
          className={styles["contribute-form__action"]}
          href={`${REPO}?${query({ title, body })}`}
          target="_blank"
          rel="noreferrer"
        >
          {t("Abrir en GitHub")}
        </a>
      </div>
      <p className={styles["contribute-form__note"]}>
        {t(
          "Nada se envía solo: se abre tu correo o GitHub con el texto ya escrito.",
        )}
      </p>
    </form>
  );
}
