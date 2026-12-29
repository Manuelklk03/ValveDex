import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SmoothScroll } from "@/components/ui/smooth-scroll";
import { ChromeScroll } from "@/components/ui/chrome-scroll";
import { CoverDive } from "@/components/ui/cover-dive";
import { ElevatorTransition } from "@/components/ui/elevator-transition";
import { RoomDive } from "@/components/ui/room-dive";
import { SagaAudio } from "@/components/ui/saga-audio";
import { GameCursor } from "@/components/ui/game-cursor";
import { LocaleProvider } from "@/lib/i18n/client";
import { getLocale, getT } from "@/lib/i18n/server";
import { locales } from "@/lib/i18n/translate";
import { MainNav } from "@/features/navigation/components/main-nav";
import { SearchPalette } from "@/features/search/components/search-palette";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "../globals.css";

// Archivo con eje de anchura: titulares anchos y pesados, como el wordmark de Valve
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Monoespaciada para códigos y fichas técnicas
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "ValveDex", template: "%s · ValveDex" },
    description: t(
      "Enciclopedia de los juegos de Valve: Half-Life, Opposing Force y Blue Shift.",
    ),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${archivo.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LocaleProvider locale={locale}>
          <ChromeScroll />
          <SmoothScroll />
          <SiteHeader nav={<MainNav />} search={<SearchPalette />} />
          {children}
          <SiteFooter />
          <GameCursor />
          <SagaAudio />
          <CoverDive />
          <RoomDive />
          {/* Después de CoverDive: una carátula se anima con su portada y el ascensor respeta ese clic */}
          <ElevatorTransition />
        </LocaleProvider>
      </body>
    </html>
  );
}
