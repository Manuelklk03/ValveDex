import type { Game } from "@/domain/game";
import { createTranslator, type Translate } from "@/lib/i18n/translate";

export function getGameYearLabel(
  game: Game,
  t: Translate = createTranslator("es"),
): string {
  return game.status === "released"
    ? String(game.releaseYear)
    : t("Cancelado en {year}", { year: game.cancelledYear });
}
