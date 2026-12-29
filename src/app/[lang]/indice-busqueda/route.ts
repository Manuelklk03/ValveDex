import { createTranslator, isLocale, locales } from "@/lib/i18n/translate";
import { buildSearchIndex } from "@/features/search/search-index";

// Para qué sirve: el buscador (Ctrl+K) descarga este JSON la primera vez que se abre, en lugar de llevar
// las más de ochocientas fichas dentro de cada página. No usa datos de la petición, así que se genera
// una sola vez al compilar.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/[lang]/indice-busqueda">,
) {
  const { lang } = await params;
  const t = createTranslator(isLocale(lang) ? lang : "es");

  return Response.json(
    buildSearchIndex().map((item) => ({
      ...item,
      name: t(item.name),
      detail: t(item.detail),
    })),
  );
}
