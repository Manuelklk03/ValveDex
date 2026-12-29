"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/link";
import type { PersonArea } from "../get-person-area";
import { personAreaLabels } from "../get-person-area";
import styles from "./people-wall.module.css";

export type WallPerson = {
  id: string;
  slug: string;
  name: string;
  role: string;
  area: PersonArea;
  photo?: string;
  credit?: string;
};

type Filter = PersonArea | "all";

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");
}

export function PeopleWall({ people }: { people: WallPerson[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  // Solo se ofrecen las áreas que tienen gente
  const areas = (Object.keys(personAreaLabels) as PersonArea[]).filter((area) =>
    people.some((person) => person.area === area),
  );
  const visible =
    filter === "all" ? people : people.filter((p) => p.area === filter);

  return (
    <section className={styles["people-wall"]} aria-label="Personas de Valve">
      <div
        className={styles["people-wall__filters"]}
        role="group"
        aria-label="Filtrar por área"
      >
        {(["all", ...areas] as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            className={styles["people-wall__filter"]}
            onClick={() => setFilter(option)}
          >
            {option === "all" ? "Todos" : personAreaLabels[option]}
          </button>
        ))}
      </div>
      <p className={styles["people-wall__count"]} role="status">
        {visible.length} {visible.length === 1 ? "persona" : "personas"}
      </p>

      <ul className={styles["people-wall__grid"]}>
        {visible.map((person) => (
          <li key={person.id} className={styles["people-wall__card"]}>
            <span className={styles["people-wall__slot"]} aria-hidden="true" />
            <p className={styles["people-wall__company"]}>
              Valve Corporation
              <span className={styles["people-wall__area"]}>
                {personAreaLabels[person.area]}
              </span>
            </p>
            {person.photo ? (
              <Image
                src={person.photo}
                alt=""
                width={320}
                height={400}
                className={styles["people-wall__portrait"]}
                sizes="16rem"
              />
            ) : (
              <span
                className={`${styles["people-wall__portrait"]} ${styles["people-wall__portrait--silhouette"]}`}
                aria-hidden="true"
              >
                {initialsOf(person.name)}
              </span>
            )}
            <h2 className={styles["people-wall__name"]}>
              <Link
                href={`/valve/personas/${person.slug}`}
                className={styles["people-wall__link"]}
              >
                {person.name}
              </Link>
            </h2>
            <p className={styles["people-wall__role"]}>{person.role}</p>
            {person.credit && (
              <p className={styles["people-wall__credit"]}>
                Foto: {person.credit}
              </p>
            )}
            <p className={styles["people-wall__id"]} aria-hidden="true">
              {person.id}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
