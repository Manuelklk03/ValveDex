import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ChromeScroll } from "@/components/ui/chrome-scroll";
import { CoverDive } from "@/components/ui/cover-dive";
import { ElevatorTransition } from "@/components/ui/elevator-transition";
import { RoomDive } from "@/components/ui/room-dive";
import { SagaAudio } from "@/components/ui/saga-audio";
import { GameCursor } from "@/components/ui/game-cursor";
import { MainNav } from "@/features/navigation/components/main-nav";
import { SearchPalette } from "@/features/search/components/search-palette";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default: "ValveDex",
    template: "%s · ValveDex",
  },
  description:
    "Enciclopedia de los juegos de Valve: Half-Life, Opposing Force y Blue Shift.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${archivo.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ChromeScroll />
        <SiteHeader nav={<MainNav />} search={<SearchPalette />} />
        {children}
        <SiteFooter />
        <GameCursor />
        <SagaAudio />
        <CoverDive />
        <RoomDive />
        {/* Después de CoverDive: una carátula se anima con su portada y el ascensor respeta ese clic */}
        <ElevatorTransition />
      </body>
    </html>
  );
}
