import { describe, expect, it } from "vitest";
import { steamEventKinds } from "@/data/steam-event-kinds";
import { getSteamEras } from "./get-steam-eras";

describe("tipos de hecho de Steam", () => {
  it("las capas de compatibilidad del cliente cuentan como cliente", () => {
    expect(steamEventKinds["steam-proton"]).toBe("client");
  });

  it("cada hecho tiene su tipo y no sobra ninguno", () => {
    const ids = getSteamEras()
      .flatMap((era) => era.events.map((event) => event.id))
      .sort();
    expect(Object.keys(steamEventKinds).sort()).toEqual(ids);
  });
});
