import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Colaborar",
  description: "Propón una corrección o un dato nuevo para ValveDex.",
};

// El correo no va en el repositorio: se pone en la variable de entorno al publicar. Sin ella solo queda GitHub
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

const template = [
  "Juego o ficha:",
  "Qué falta o está mal:",
  "Cómo debería decir:",
  "Fuente (enlace o dónde se ve en el juego):",
].join("\n\n");

const query = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

export default function ContributePage() {
  return (
    <main className={styles["contribute-page"]}>
      <Breadcrumb
        items={[{ label: "Inicio", href: "/" }, { label: "Colaborar" }]}
      />

      <h1 className={styles["contribute-page__title"]}>¿Falta algo?</h1>
      <p className={styles["contribute-page__text"]}>
        Si ves un dato que falta, un error o algo que añadir de cualquier juego,
        envíalo. Se comprueba antes de publicarlo.
      </p>
      <p className={styles["contribute-page__text"]}>
        Lo más útil es decir qué ficha es, qué debería poner y de dónde sale.
      </p>

      <div className={styles["contribute-page__actions"]}>
        {email && (
          <a
            className={styles["contribute-page__action"]}
            href={`mailto:${email}?${query({ subject: "Propuesta para ValveDex", body: template })}`}
          >
            Escribir un correo
          </a>
        )}
        <a
          className={styles["contribute-page__action"]}
          href={`https://github.com/Manuelklk03/ValveDex/issues/new?${query({ title: "Propuesta: ", body: template })}`}
          target="_blank"
          rel="noreferrer"
        >
          Proponerlo en GitHub
        </a>
      </div>
    </main>
  );
}
