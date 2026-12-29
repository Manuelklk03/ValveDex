import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ValveHero } from "@/features/valve/components/valve-hero";
import { getValvePeople } from "@/features/valve/get-valve-people";
import { getPersonArea } from "@/features/valve/get-person-area";
import { PeopleWall } from "@/features/valve/components/people-wall";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Gente de Valve"),
    description: t(
      "Fundadores, guionistas y diseñadores que han hecho los juegos y la plataforma de Valve.",
    ),
  };
}

export default async function ValvePeoplePage() {
  const t = await getT();
  const wallPeople = getValvePeople().map((person) => ({
    id: person.id,
    slug: person.slug,
    name: person.name,
    role: t(person.role),
    area: getPersonArea(person),
    photo: person.image?.src,
    // Las fotos CC exigen autor y licencia junto a la imagen
    credit: person.image
      ? [
          person.image.credit && t(person.image.credit).split(";")[0],
          person.image.license && t(person.image.license),
        ]
          .filter(Boolean)
          .join(", ")
      : undefined,
  }));

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Inicio", href: "/" },
              { label: "Valve", href: "/valve" },
              { label: "Gente" },
            ]}
          />
        }
        eyebrow="Valve"
        title={t("Gente de Valve")}
        intro={t(
          "Las personas detrás de los juegos y de la plataforma, con su papel y sus fuentes.",
        )}
      />
      <PeopleWall people={wallPeople} />
    </main>
  );
}
