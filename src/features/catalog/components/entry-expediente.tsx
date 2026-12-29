import type { ReactNode } from "react";
import { getT } from "@/lib/i18n/server";
import styles from "./entry-expediente.module.css";

export type ExpedienteSection = {
  id: string;
  label: string;
  // Cantidad que se muestra junto al nombre (notas, apariciones…)
  count?: number;
  content: ReactNode;
};

type EntryExpedienteProps = {
  sections: ExpedienteSection[];
  // Variante del dossier del juego, para que el expediente use su material
  variant?: string;
};

// Cuerpo de una ficha: un índice que salta a cada sección y todas las secciones siempre visibles, una tras otra.
// Nada se esconde tras botones: lo que la ficha sabe está en la página
export async function EntryExpediente({
  sections,
  variant,
}: EntryExpedienteProps) {
  const t = await getT();

  return (
    <div className={styles["expediente"]} data-variant={variant}>
      <nav
        className={styles["expediente__index"]}
        aria-label={t("Secciones de la ficha")}
      >
        <p className={styles["expediente__index-title"]}>{t("Expediente")}</p>
        <ol className={styles["expediente__index-list"]}>
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={styles["expediente__index-link"]}
              >
                {t(section.label)}
                {section.count !== undefined && (
                  <span className={styles["expediente__count"]}>
                    {section.count}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className={styles["expediente__body"]}>
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className={styles["expediente__section"]}
          >
            <h2
              id={`${section.id}-title`}
              className={styles["expediente__title"]}
            >
              {t(section.label)}
            </h2>
            {section.content}
          </section>
        ))}
      </div>
    </div>
  );
}
