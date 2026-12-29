import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import styles from "./page.module.css";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Colaborar"),
    description: t("Propón una corrección o un dato nuevo para ValveDex."),
  };
}

// El correo no va en el repositorio: se pone en la variable de entorno al publicar. Sin ella solo queda GitHub
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

const query = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

export default async function ContributePage() {
  const t = await getT();
  const template = [
    t("Juego o ficha:"),
    t("Qué falta o está mal:"),
    t("Cómo debería decir:"),
    t("Fuente (enlace o dónde se ve en el juego):"),
  ].join("\n\n");

  return (
    <main className={styles["contribute-page"]}>
      <Breadcrumb
        items={[{ label: "Inicio", href: "/" }, { label: "Colaborar" }]}
      />

      <h1 className={styles["contribute-page__title"]}>{t("¿Falta algo?")}</h1>
      <p className={styles["contribute-page__text"]}>
        {t(
          "Si ves un dato que falta, un error o algo que añadir de cualquier juego, envíalo. Se comprueba antes de publicarlo.",
        )}
      </p>
      <p className={styles["contribute-page__text"]}>
        {t(
          "Lo más útil es decir qué ficha es, qué debería poner y de dónde sale.",
        )}
      </p>

      <div className={styles["contribute-page__actions"]}>
        {email && (
          <a
            className={styles["contribute-page__action"]}
            href={`mailto:${email}?${query({ subject: t("Propuesta para ValveDex"), body: template })}`}
          >
            {t("Escribir un correo")}
          </a>
        )}
        <a
          className={styles["contribute-page__action"]}
          href={`https://github.com/Manuelklk03/ValveDex/issues/new?${query({ title: t("Propuesta: "), body: template })}`}
          target="_blank"
          rel="noreferrer"
        >
          {t("Proponerlo en GitHub")}
        </a>
      </div>
    </main>
  );
}
