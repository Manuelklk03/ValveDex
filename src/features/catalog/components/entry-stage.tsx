import type { ReactNode } from "react";
import type { EntryCategory } from "@/domain/entry";
import { getT } from "@/lib/i18n/server";
import styles from "./entry-stage.module.css";

type EntryStageProps = {
  // El visor 3D (o la imagen) de la ficha
  children: ReactNode;
  // Categoría de la ficha: cada una enmarca el visor a su manera (vitrina, credencial, retícula…)
  category?: EntryCategory;
  // Variante del dossier del juego (su material) y rótulo de la sala de la que viene la ficha («Alijo», «Intendencia»…)
  variant?: string;
  plaque?: string;
};

// Marco del visor de una ficha: la pieza es la protagonista y el resto de la información va debajo, en el expediente,
// siempre a la vista. Sin botones ni paneles encima del visor, así nada se monta sobre él
export async function EntryStage({
  children,
  category,
  variant,
  plaque,
}: EntryStageProps) {
  const t = await getT();

  return (
    <div
      className={styles["entry-stage"]}
      data-category={category}
      data-variant={variant}
    >
      {plaque && <p className={styles["entry-stage__plaque"]}>{t(plaque)}</p>}
      <div className={styles["entry-stage__viewer"]}>{children}</div>
    </div>
  );
}
