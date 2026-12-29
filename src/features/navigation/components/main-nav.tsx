import { NavMenu, type NavMenuGroup } from "@/components/ui/nav-menu";
import { getT } from "@/lib/i18n/server";
import {
  getUniverseMenuGroups,
  getValveMenuGroups,
} from "@/features/navigation/get-nav-menus";

// Navegación principal de la cabecera: dos menús grandes (Universos y Valve). «Explorar» se busca con Ctrl+K.
export async function MainNav() {
  const t = await getT();
  // Los nombres propios no están en el diccionario: se quedan igual
  const translated = (groups: NavMenuGroup[]) =>
    groups.map((group) => ({
      ...group,
      title: t(group.title),
      links: group.links.map((link) => ({
        ...link,
        label: t(link.label),
        detail: link.detail && t(link.detail),
      })),
    }));

  return (
    <>
      <li>
        <NavMenu
          label={t("Universos")}
          groups={translated(getUniverseMenuGroups())}
          footerLink={{
            label: t("Ver todos los universos"),
            href: "/universos",
          }}
        />
      </li>
      <li>
        <NavMenu label="Valve" groups={translated(getValveMenuGroups())} />
      </li>
    </>
  );
}
