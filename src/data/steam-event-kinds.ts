// Qué función de Steam cuenta cada hecho de su historia. Se guarda aparte de los hechos para no tocar sus textos.

export type SteamEventKind = "store" | "community" | "client" | "hardware";

export const steamEventKindLabels: Record<SteamEventKind, string> = {
  store: "Tienda y juegos",
  community: "Comunidad",
  client: "Cliente y servicios",
  hardware: "Streaming y hardware",
};

export const steamEventKinds: Record<string, SteamEventKind> = {
  "steam-beta": "client",
  "steam-launch": "store",
  "steam-half-life-2": "store",
  "steam-third-party": "store",
  "steam-ea-distribution": "store",
  "steam-steamworks": "client",
  "steam-cloud": "client",
  "steam-mac": "client",
  "steam-greenlight": "store",
  "steam-big-picture": "client",
  "steam-linux": "client",
  "steam-steamos": "hardware",
  "steam-direct": "store",
  "steam-library-2019": "client",
  "steam-free-to-play": "store",
  "steam-workshop": "community",
  "steam-mobile": "client",
  "steam-early-access": "store",
  "steam-family-sharing": "community",
  "steam-in-home-streaming": "hardware",
  "steam-link-app": "hardware",
  "steam-proton": "hardware",
  "steam-remote-play": "hardware",
  "steam-game-festival": "community",
  "steam-points": "community",
  "steam-dynamic-cloud-sync": "client",
  "steam-charts": "store",
  "steam-os-compatible": "hardware",
  "steam-hardware-2025": "hardware",
  "steam-verified-expansion": "hardware",
  "steam-deck-ships": "hardware",
  "steam-big-picture-deck": "client",
  "steam-client-2023": "client",
  "steamvr-2": "hardware",
};
