import type { Metadata } from "next";
import Image from "next/image";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ValveHero } from "@/features/valve/components/valve-hero";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getValvePeople,
  getValvePersonBySlug,
} from "@/features/valve/get-valve-people";
import {
  getEntryCreditsFor,
  getMilestonesMentioning,
} from "@/features/valve/get-valve-links";
import styles from "../../valve-page.module.css";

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
}: PageProps<"/valve/personas/[personSlug]">): Promise<Metadata> {
  const { personSlug } = await params;

  const person = getValvePersonBySlug(personSlug);
  return {
    title: person?.name ?? "Persona no encontrada",
    description: person?.summary ?? "Descripción no encontrada",
  };
}

export default async function ValvePersonPage({
  params,
}: PageProps<"/valve/personas/[personSlug]">) {
  const { personSlug } = await params;

  const person = getValvePersonBySlug(personSlug);

  if (!person) return notFound();

  const milestones = getMilestonesMentioning(person.name);
  const credits = getEntryCreditsFor(person.name);

  return (
    <main>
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
        eyebrow={person.role}
        title={person.name}
        intro={person.summary}
        media={
          person.image && (
            <figure className={styles["valve-page__portrait"]}>
              <Image
                src={person.image.src}
                alt={person.image.alt}
                width={person.image.width}
                height={person.image.height}
                priority
                className={styles["valve-page__portrait-image"]}
              />
              <figcaption className={styles["valve-page__portrait-credit"]}>
                Foto:{" "}
                <a
                  href={person.image.source.url}
                  className={styles["valve-page__source-link"]}
                >
                  {person.image.credit}
                </a>
                {person.image.license && (
                  <>
                    {" · "}
                    {person.image.licenseUrl ? (
                      <a
                        href={person.image.licenseUrl}
                        className={styles["valve-page__source-link"]}
                      >
                        {person.image.license}
                      </a>
                    ) : (
                      person.image.license
                    )}
                  </>
                )}
              </figcaption>
            </figure>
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
              En la historia de Valve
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
                  <Link
                    href="/valve/historia"
                    className={styles["valve-page__related-link"]}
                  >
                    {milestone.title}
                  </Link>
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
              Fichas donde figura
            </h2>
            <ul className={styles["valve-page__related"]}>
              {credits.map(({ entry, role }) => (
                <li
                  key={`${entry.id}-${role}`}
                  className={styles["valve-page__related-item"]}
                >
                  <span className={styles["valve-page__related-role"]}>
                    {role}
                  </span>
                  <Link
                    href={`/fichas/${entry.slug}`}
                    className={styles["valve-page__related-link"]}
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
            </ul>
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
            Fuentes
          </h2>
          <ul className={styles["valve-page__sources"]}>
            {person.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  className={styles["valve-page__source-link"]}
                >
                  {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
