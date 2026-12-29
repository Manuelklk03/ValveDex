import Link from "@/components/ui/link";
import styles from "./breadcrumb.module.css";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  // Si se da, añade «Volver al archivero» al final de la ruta (la portada abre el cajón de esa saga)
  mapHref?: string;
};

// Ruta de navegación: siempre en el mismo sitio; el último elemento es la página actual
export function Breadcrumb({ items, mapHref }: BreadcrumbProps) {
  return (
    <nav aria-label="Ruta de navegación" className={styles["breadcrumb"]}>
      <ol className={styles["breadcrumb__list"]}>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li
              key={item.href ?? item.label}
              className={styles["breadcrumb__item"]}
            >
              {item.href && !isCurrent ? (
                <Link href={item.href} className={styles["breadcrumb__link"]}>
                  {item.label}
                </Link>
              ) : (
                <span
                  className={styles["breadcrumb__current"]}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {mapHref && (
        <Link href={mapHref} className={styles["breadcrumb__map"]}>
          <span aria-hidden="true">← </span>
          Volver al archivero
        </Link>
      )}
    </nav>
  );
}
