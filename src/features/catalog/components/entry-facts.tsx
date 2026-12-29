import {
  localizeNumbers,
  type EntryDifficulty,
  type EntryFact,
} from "@/features/catalog/get-entry-facts";
import { getLocale, getT } from "@/lib/i18n/server";
import styles from "./entry-facts.module.css";

type EntryFactsProps = {
  facts: EntryFact[];
  difficulty?: EntryDifficulty;
};

const levels = [
  { key: "easy", name: "Fácil" },
  { key: "medium", name: "Normal" },
  { key: "hard", name: "Difícil" },
] as const;

// Hoja de datos de una ficha: cada dato en su casilla y, si la ficha tiene cifras por dificultad (daño de un arma,
// salud de un enemigo), tres barras comparables en lugar de una cadena «10 / 10 / 10»
export async function EntryFacts({ facts, difficulty }: EntryFactsProps) {
  const t = await getT();
  const locale = await getLocale();
  const max = difficulty
    ? Math.max(...levels.map(({ key }) => difficulty.values[key]), 1)
    : 1;

  return (
    <div className={styles["entry-facts"]}>
      {facts.length > 0 && (
        <dl className={styles["entry-facts__grid"]}>
          {facts.map((fact) => (
            <div key={fact.label} className={styles["entry-facts__cell"]}>
              <dt className={styles["entry-facts__label"]}>{t(fact.label)}</dt>
              <dd className={styles["entry-facts__value"]}>
                {localizeNumbers(t(fact.value), locale)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {difficulty && (
        <div className={styles["entry-facts__difficulty"]}>
          <h3 className={styles["entry-facts__label"]}>
            {t("{label} por dificultad", { label: t(difficulty.label) })}
          </h3>
          <ul className={styles["entry-facts__bars"]}>
            {levels.map(({ key, name }) => {
              const value = difficulty.values[key];

              return (
                <li key={key} className={styles["entry-facts__bar-row"]}>
                  <span className={styles["entry-facts__bar-name"]}>
                    {t(name)}
                  </span>
                  <span
                    className={styles["entry-facts__bar"]}
                    aria-hidden="true"
                  >
                    <span
                      className={styles["entry-facts__bar-fill"]}
                      style={{
                        width: `${Math.max(value > 0 ? 3 : 0, (value / max) * 100)}%`,
                      }}
                    />
                  </span>
                  <span className={styles["entry-facts__bar-value"]}>
                    {value.toLocaleString(locale)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
