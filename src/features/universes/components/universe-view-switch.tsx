"use client";

import { useState, type ReactNode } from "react";
import styles from "./universe-view-switch.module.css";

type View = "strips" | "cards";

const views: { id: View; label: string }[] = [
  { id: "strips", label: "Franjas" },
  { id: "cards", label: "Tarjetas" },
];

// Conmutador de vista de la lista de sagas. Las dos vistas comparten el mismo marcado (lo dibuja el servidor): solo
// cambia el atributo `data-view`, que el CSS de la página usa para pasar de franjas con línea de tiempo a tarjetas
export function UniverseViewSwitch({
  children,
  listClassName,
}: {
  children: ReactNode;
  // Clase del contenedor de la lista (la lleva la página, que es quien define sus estilos por vista)
  listClassName: string;
}) {
  const [view, setView] = useState<View>("strips");

  return (
    <>
      <div
        className={styles["universe-view-switch"]}
        role="group"
        aria-label="Vista de la lista de sagas"
      >
        {views.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles["universe-view-switch__button"]}
            aria-pressed={view === item.id}
            onClick={() => setView(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={listClassName} data-view={view}>
        {children}
      </div>
    </>
  );
}
