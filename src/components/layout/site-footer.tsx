import styles from "./site-footer.module.css";
import Link from "@/components/ui/link";
import { getT } from "@/lib/i18n/server";
import { BackToTop } from "./back-to-top";

export async function SiteFooter() {
  const t = await getT();

  return (
    <footer className={styles["site-footer"]}>
      <div className={styles["site-footer__inner"]}>
        <p className={styles["site-footer__notice"]}>
          {t(
            "ValveDex es un proyecto de fans sin relación oficial con Valve Corporation. Half-Life, Steam y el resto de nombres y marcas pertenecen a sus respectivos propietarios.",
          )}
        </p>
        <div className={styles["site-footer__row"]}>
          <nav aria-label={t("Pie")} className={styles["site-footer__links"]}>
            <Link
              href="/explorar"
              prefetch={false}
              className={styles["site-footer__link"]}
            >
              {t("Explorar fichas")}
            </Link>
            <Link href="/creditos" className={styles["site-footer__link"]}>
              {t("Créditos y fuentes")}
            </Link>
            <Link href="/colaborar" className={styles["site-footer__link"]}>
              {t("Proponer una corrección")}
            </Link>
          </nav>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
