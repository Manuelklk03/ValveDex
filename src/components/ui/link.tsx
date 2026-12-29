"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "@/lib/i18n/client";
import { localePath } from "@/lib/i18n/translate";

// El Link de Next que conserva el idioma: en inglés antepone /en a las direcciones internas
export default function Link({
  href,
  ...props
}: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return (
    <NextLink
      href={
        typeof href === "string"
          ? localePath(locale, href)
          : {
              ...href,
              pathname: href.pathname && localePath(locale, href.pathname),
            }
      }
      {...props}
    />
  );
}
