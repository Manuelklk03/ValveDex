import Link from "@/components/ui/link";
import styles from "./breadcrumb.module.css";
import { getT } from "@/lib/i18n/server";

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
export async function Breadcrumb({ items, mapHref }: BreadcrumbProps) {
  const t = await getT();
  return (
    <nav aria-label={t("Ruta de navegación")} className={styles["breadcrumb"]}>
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
                  {t(item.label)}
                </Link>
              ) : (
                <span
                  className={styles["breadcrumb__current"]}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {t(item.label)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {mapHref && (
        <Link href={mapHref} className={styles["breadcrumb__map"]}>
          <span aria-hidden="true">← </span>
          {t("Volver al archivero")}
        </Link>
      )}
    </nav>
  );
}
