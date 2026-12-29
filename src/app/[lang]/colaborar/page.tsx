import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ValveWheel } from "@/components/ui/valve-wheel";
import { games } from "@/data/games";
import { getT } from "@/lib/i18n/server";
import { ContributeForm } from "./contribute-form";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Colaborar"),
    description: t("Propón una corrección o un dato nuevo para ValveDex."),
  };
}

// El correo no va en el repositorio: se pone en la variable de entorno al publicar. Sin ella solo queda GitHub
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export default async function ContributePage() {
  const t = await getT();
  const steps = [
    "Rellenas el parte y lo envías.",
    "Se comprueba contra el juego o la fuente.",
    "Si cuadra, se publica.",
  ];

  return (
    <main className={styles["contribute-page"]}>
      <Breadcrumb
        items={[{ label: "Inicio", href: "/" }, { label: "Colaborar" }]}
      />

      <div className={styles["contribute-page__columns"]}>
        <div>
          <ValveWheel className={styles["contribute-page__wheel"]} />
          <h1 className={styles["contribute-page__title"]}>
            {t("¿Falta algo?")}
          </h1>
          <p className={styles["contribute-page__text"]}>
            {t(
              "Si ves un dato que falta, un error o algo que añadir de cualquier juego, envíalo. Se comprueba antes de publicarlo.",
            )}
          </p>
          <ol className={styles["contribute-page__steps"]}>
            {steps.map((step) => (
              <li key={step}>{t(step)}</li>
            ))}
          </ol>
        </div>
        <ContributeForm
          email={email}
          games={games.map((game) => t(game.name))}
        />
      </div>
    </main>
  );
}
