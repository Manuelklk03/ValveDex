"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/link";
import type { ValveHardware } from "@/domain/valve-hardware";
import styles from "./hardware-showcase.module.css";

export type ShowcaseDevice = Pick<
  ValveHardware,
  "id" | "slug" | "name" | "year" | "tagline" | "specs" | "image"
> & {
  categoryLabel: string;
};

type HardwareShowcaseProps = {
  devices: ShowcaseDevice[];
  labels: {
    list: string;
    photo: string;
    more: string;
    steamStore: string;
  };
};

// Un dispositivo en grande y debajo la tira para elegir otro
export function HardwareShowcase({ devices, labels }: HardwareShowcaseProps) {
  const [selected, setSelected] = useState(0);
  const device = devices[selected];
  const top = useRef<HTMLDivElement>(null);

  // /valve/hardware#steam-deck abre ese dispositivo
  useEffect(() => {
    const show = () => {
      const slug = window.location.hash.slice(1);
      const index = devices.findIndex((item) => item.slug === slug);
      if (index >= 0) setSelected(index);
    };
    const id = window.requestAnimationFrame(show);
    window.addEventListener("hashchange", show);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("hashchange", show);
    };
  }, [devices]);

  if (!device) return null;
  const { image } = device;

  return (
    <div ref={top} tabIndex={-1} className={styles["hardware-showcase"]}>
      <article
        key={device.id}
        className={styles["hardware-showcase__stage"]}
        aria-live="polite"
      >
        <div className={styles["hardware-showcase__info"]}>
          <p className={styles["hardware-showcase__meta"]}>
            <span>{device.year}</span>
            <span className={styles["hardware-showcase__category"]}>
              {device.categoryLabel}
            </span>
          </p>
          <h2 className={styles["hardware-showcase__title"]}>{device.name}</h2>
          <p className={styles["hardware-showcase__tagline"]}>
            {device.tagline}
          </p>
          <dl className={styles["hardware-showcase__specs"]}>
            {device.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
          <Link
            href={`/valve/hardware/${device.slug}`}
            className={styles["hardware-showcase__more"]}
          >
            {labels.more}
            <span className="sr-only">: {device.name}</span>
          </Link>
        </div>
        {image && (
          <figure className={styles["hardware-showcase__figure"]}>
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 56rem) 40rem, 100vw"
              loading="eager"
              className={styles["hardware-showcase__photo"]}
            />
            <figcaption className={styles["hardware-showcase__caption"]}>
              {labels.photo} {image.credit} ·{" "}
              {image.licenseUrl ? (
                <a href={image.licenseUrl}>{image.license}</a>
              ) : (
                image.license
              )}{" "}
              ·{" "}
              <a href={image.source.url}>
                {image.source.kind === "official"
                  ? labels.steamStore
                  : "Wikimedia Commons"}
              </a>
            </figcaption>
          </figure>
        )}
      </article>

      <ul
        className={styles["hardware-showcase__strip"]}
        aria-label={labels.list}
      >
        {devices.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              className={styles["hardware-showcase__thumb"]}
              aria-pressed={index === selected}
              onClick={() => {
                setSelected(index);
                // El enlace queda compartible y se conserva al recargar
                window.history.replaceState(null, "", `#${item.slug}`);
                // En pantallas bajas la tira queda lejos del dispositivo: se vuelve a él
                if (window.matchMedia("(max-width: 55.99rem)").matches) {
                  top.current?.scrollIntoView({ block: "start" });
                  // El foco acompaña a la vista: si no, se queda en un botón fuera de pantalla
                  top.current?.focus({ preventScroll: true });
                }
              }}
            >
              {item.image && (
                <Image
                  src={item.image.src}
                  alt=""
                  width={item.image.width}
                  height={item.image.height}
                  sizes="10rem"
                />
              )}
              <span>{item.name}</span>
              <span className={styles["hardware-showcase__year"]}>
                {item.year}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
