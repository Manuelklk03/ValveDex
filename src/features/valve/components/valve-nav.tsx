"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./valve-nav.module.css";

const rooms = [
  { href: "/valve", label: "Índice" },
  { href: "/valve/historia", label: "Historia" },
  { href: "/valve/personas", label: "Gente" },
  { href: "/valve/hardware", label: "Hardware" },
  { href: "/valve/steam", label: "Steam" },
];

// Barra para saltar entre las salas de Valve sin volver al índice
export function ValveNav() {
  const pathname = usePathname();

  return (
    <nav className={styles["valve-nav"]} aria-label="Salas de Valve">
      <ul className={styles["valve-nav__list"]}>
        {rooms.map((room) => {
          const current =
            room.href === "/valve"
              ? pathname === room.href
              : pathname.startsWith(room.href);

          return (
            <li key={room.href}>
              <Link
                href={room.href}
                className={styles["valve-nav__link"]}
                aria-current={current ? "page" : undefined}
              >
                {room.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
