import type { Metadata } from "next";
import archive from "@/features/valve/components/archive.module.css";
import Image from "next/image";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ValveHero } from "@/features/valve/components/valve-hero";
import { EntryCard } from "@/features/catalog/components/entry-card";
import {
  getPersonArea,
  personAreaLabels,
} from "@/features/valve/get-person-area";
import Link from "@/components/ui/link";
import { notFound } from "next/navigation";
import { GabenEntrance } from "@/features/valve/components/gaben-entrance";
import {
  getValvePeople,
  getValvePersonBySlug,
} from "@/features/valve/get-valve-people";
import {
  getEntryCreditsFor,
  getMilestonesMentioning,
} from "@/features/valve/get-valve-links";
import styles from "../../valve-page.module.css";
import { getT } from "@/lib/i18n/server";

// Next 16.4 avisa en desarrollo de que `params` se lee fuera de Suspense; la página se genera entera
// en el build, así que se excluye de la validación de navegación instantánea
export const instant = false;

export function generateStaticParams() {
  return getValvePeople().map((person) => ({
    personSlug: person.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/valve/personas/[personSlug]">): Promise<Metadata> {
  const { personSlug } = await params;

  const person = getValvePersonBySlug(personSlug);
  const t = await getT();
  return {
    title: person?.name ?? t("Persona no encontrada"),
    description: t(person?.summary ?? "Descripción no encontrada"),
  };
}

export default async function ValvePersonPage({
  params,
}: PageProps<"/[lang]/valve/personas/[personSlug]">) {
  const { personSlug } = await params;

  const person = getValvePersonBySlug(personSlug);

  if (!person) return notFound();

  const t = await getT();
  const milestones = getMilestonesMentioning(person.name);
  const credits = getEntryCreditsFor(person.name);
  const roles = (["Diseño", "Voz"] as const)
    .map((role) => ({
      role,
      entries: credits.filter((c) => c.role === role).map((c) => c.entry),
    }))
    .filter((group) => group.entries.length > 0);
  const portrait = person.image ? (
    <figure className={styles["valve-page__portrait"]}>
      <Image
        src={person.image.src}
        alt={t(person.image.alt)}
        width={person.image.width}
        height={person.image.height}
        priority
        className={styles["valve-page__portrait-image"]}
      />
      <figcaption className={styles["valve-page__portrait-credit"]}>
        {t("Foto:")}{" "}
        <a
          href={person.image.source.url}
          className={styles["valve-page__source-link"]}
        >
          {t(person.image.credit ?? "")}
        </a>
        {person.image.license && (
          <>
            {" · "}
            {person.image.licenseUrl ? (
              <a
                href={person.image.licenseUrl}
                className={styles["valve-page__source-link"]}
              >
                {t(person.image.license)}
              </a>
            ) : (
              t(person.image.license)
            )}
          </>
        )}
      </figcaption>
    </figure>
  ) : (
    <span className={styles["valve-page__silhouette"]} aria-hidden="true">
      {person.name
        .split(" ")
        .slice(0, 2)
        .map((word) => word[0])
        .join("")}
    </span>
  );
  const people = getValvePeople();
  const index = people.findIndex((p) => p.slug === person.slug);
  const neighbour = (step: number) =>
    people[(index + step + people.length) % people.length];

  return (
    <main className={archive.archive}>
      <ValveHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: "Inicio", href: "/" },
              { label: "Valve", href: "/valve" },
              { label: "Gente", href: "/valve/personas" },
              { label: person.name },
            ]}
          />
        }
        eyebrow={`${t(person.role)} · ${t(personAreaLabels[getPersonArea(person)])}`}
        title={person.name}
        intro={t(person.summary)}
        media={
          person.slug === "gabe-newell" ? (
            <GabenEntrance
              labels={{
                listen: t("Escuchar a Gabe"),
                source: t(
                  "Voz: comentario de desarrollador de Half-Life 2 © Valve",
                ),
              }}
            >
              {portrait}
            </GabenEntrance>
          ) : (
            portrait
          )
        }
      />
      <div className={styles["valve-page"]}>
        {milestones.length > 0 && (
          <section
            className={styles["valve-page__section"]}
            aria-labelledby="history-title"
          >
            <h2
              id="history-title"
              className={styles["valve-page__section-title"]}
            >
              {t("En la historia de Valve")}
            </h2>
            <ul className={styles["valve-page__related"]}>
              {milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className={styles["valve-page__related-item"]}
                >
                  <span className={styles["valve-page__related-year"]}>
                    {milestone.year}
                  </span>
                  <div>
                    <Link
                      href="/valve/historia"
                      className={styles["valve-page__related-link"]}
                    >
                      {t(milestone.title)}
                    </Link>
                    <p className={styles["valve-page__related-text"]}>
                      {t(milestone.description)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {credits.length > 0 && (
          <section
            className={styles["valve-page__section"]}
            aria-labelledby="credits-title"
          >
            <h2
              id="credits-title"
              className={styles["valve-page__section-title"]}
            >
              {t("Fichas donde figura")}
            </h2>
            {roles.map((group) => (
              <div key={group.role} className={styles["valve-page__credits"]}>
                <p className={styles["valve-page__credits-role"]}>
                  {t(group.role)} · {group.entries.length}
                </p>
                <div className={styles["valve-page__cards"]}>
                  {group.entries.map((entry) => (
                    <EntryCard key={entry.id} entry={entry} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}
        <section
          className={styles["valve-page__section"]}
          aria-labelledby="sources-title"
        >
          <h2
            id="sources-title"
            className={styles["valve-page__section-title"]}
          >
            {t("Fuentes")}
          </h2>
          <ul className={styles["valve-page__sources"]}>
            {person.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className={styles["valve-page__source-link"]}
                >
                  {t(source.title)}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <nav
          aria-label={t("Otras personas")}
          className={styles["valve-page__pager"]}
        >
          {[neighbour(-1), neighbour(1)].map((other, i) => (
            <Link
              key={i}
              href={`/valve/personas/${other.slug}`}
              className={styles["valve-page__source-link"]}
            >
              {i === 0 ? `← ${other.name}` : `${other.name} →`}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
