"use client";

import { createContext, use, useMemo, type ReactNode } from "react";
import { createTranslator, type Locale } from "./translate";

const LocaleContext = createContext<Locale>("es");

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale() {
  return use(LocaleContext);
}

export function useT() {
  const locale = useLocale();
  return useMemo(() => createTranslator(locale), [locale]);
}
