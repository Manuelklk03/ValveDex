import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Solo al construir la imagen de Docker (Dockerfile): deja en .next/standalone lo necesario para ejecutar el servidor.
  // Con ese modo, «next start» avisa de que no es compatible, así que el build normal no lo activa
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // 100 para las capturas de modelos del comparador: a 75 (el valor por defecto) se emborronan
    qualities: [75, 100],
  },
  experimental: {
    agentUpgrade: "security",
  },
  // Las páginas viven en app/[lang]. El español no lleva prefijo: se reescribe a /es sin cambiar la dirección
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/es" },
        {
          source: "/:path((?!en$|en/|es$|es/|_next/|version$)[^.]*)",
          destination: "/es/:path",
        },
      ],
      afterFiles: [],
      // Lo que no encaja con ninguna página
      fallback: ["es", "en"].map((lang) => ({
        source: `/${lang}/:path*`,
        destination: `/${lang}/no-encontrado`,
      })),
    };
  },
  // Fichas que cambiaron de dirección: la antigua sigue llevando a su contenido
  async redirects() {
    return [
      // Los guantes salieron de Armas: tienen apartado propio
      ...["", "/en", "/es"].map((lang) => ({
        source: `${lang}/fichas/arma-guantes`,
        destination: `${lang}/universos/counter-strike/counter-strike-global-offensive/guantes`,
        permanent: true,
      })),
      // Team Fortress ya no tiene apartado de clases: se llega a ellas desde cada equipo
      {
        source: "/universos/team-fortress/:game/personajes",
        destination: "/universos/team-fortress/:game/equipos",
        permanent: true,
      },
      {
        // La ficha conjunta se dividió en cuatro clases de marines aliados (cierre de R3)
        source: "/fichas/ingenieros-y-medicos-hecu",
        destination: "/fichas/ingenieros-hecu",
        permanent: true,
      },
      {
        // Terroristas y Antiterroristas pasaron de personajes a bandos
        source: "/fichas/personaje-terroristas",
        destination: "/fichas/bando-terroristas",
        permanent: true,
      },
      {
        source: "/fichas/personaje-antiterroristas",
        destination: "/fichas/bando-antiterroristas",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
