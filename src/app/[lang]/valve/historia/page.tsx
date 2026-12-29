import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getMilestoneKind } from "@/features/valve/get-milestone-kind";
import { getValveHardware } from "@/features/valve/get-valve-hardware";
import { getValveMilestones } from "@/features/valve/get-valve-milestones";
import { getValvePeople } from "@/features/valve/get-valve-people";
import {
  getMilestoneGame,
  getMilestoneLinks,
} from "@/features/valve/get-valve-links";
import { HistoryLine } from "@/features/valve/components/history-line";
import { ValveHero } from "@/features/valve/components/valve-hero";
import { getT, localize } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Historia de Valve"),
    description: t("Cronología de Valve, desde su fundación en 1996"),
  };
}

export default async function ValveHistoryPage() {
  const t = await getT();
  // Imagen de cada dispositivo y persona, por la ruta de su página
  const pictures = new Map(
    [
      ...getValveHardware().map((item) => ({
        href: `/valve/hardware/${item.slug}`,
        image: item.image,
      })),
      ...getValvePeople().map((person) => ({
        href: `/valve/personas/${person.slug}`,
        image: person.image,
      })),
    ].flatMap(({ href, image }) => (image ? [[href, image]] : [])),
  );
  const milestones = getValveMilestones().map((milestone) => {
    const links = getMilestoneLinks(milestone);

    return {
      ...milestone,
      ...getMilestoneKind(milestone.id),
      links,
      game: getMilestoneGame(milestone.id),
      picture: links
        .map((link) => pictures.get(link.href))
        .find((image) => image !== undefined),
    };
  });

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Inicio", href: "/" },
              { label: "Valve", href: "/valve" },
              { label: "Historia" },
            ]}
          />
        }
        eyebrow="Valve"
        title={t("Historia de Valve")}
        intro={t("Los momentos clave de Valve, desde su fundación en 1996")}
      />
      <HistoryLine milestones={await localize(milestones)} />
    </main>
  );
}
