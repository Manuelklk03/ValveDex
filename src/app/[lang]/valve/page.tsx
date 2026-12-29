import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ValveHero } from "@/features/valve/components/valve-hero";
import { ValveRooms } from "@/features/valve/components/valve-rooms";
import { getValveRooms } from "@/features/valve/get-valve-rooms";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Valve"),
    description: t(
      "La empresa detrás de Half-Life y Steam: su historia, la plataforma, su hardware y las personas que la hicieron.",
    ),
  };
}

export default async function ValvePage() {
  const t = await getT();
  const rooms = getValveRooms();

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[{ label: "Inicio", href: "/" }, { label: "Valve" }]}
          />
        }
        eyebrow="Valve"
        title="Valve"
        intro={t(
          "La empresa de Bellevue que hizo Half-Life, Team Fortress, Portal y Steam. Elige una sala.",
        )}
      />
      <ValveRooms rooms={rooms} />
    </main>
  );
}
