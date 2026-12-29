// Música de cada saga: un fragmento corto recortado de los juegos (scripts/cut-saga-audio.mjs, public/audio/sagas) y el
// tema completo en la subida oficial de YouTube, si la hay. © Valve
export type SagaMusic = {
  name: string;
  clip: string;
  // Archivo del que sale el fragmento
  origin: string;
  // Vídeo de un canal «Topic» oficial de la distribución
  youtube?: { id: string; title: string };
};

export const sagaMusic: Record<string, SagaMusic> = {
  "half-life": {
    name: "Half-Life",
    clip: "/audio/sagas/half-life.mp3",
    origin: "valve/media/Half-Life02.mp3",
    youtube: { id: "4xzCroUOj2U", title: "Valve Theme (Extended)" },
  },
  portal: {
    name: "Portal",
    clip: "/audio/sagas/portal.mp3",
    origin: "portal/sound/music/portal_still_alive.mp3",
    youtube: { id: "-JZLqTnZZlY", title: "Still Alive" },
  },
  "team-fortress": {
    name: "Team Fortress",
    clip: "/audio/sagas/team-fortress.mp3",
    origin: "tf/sound/ui/gamestartup1.mp3",
    youtube: { id: "le2VALy6aZQ", title: "Team Fortress 2" },
  },
  "left-4-dead": {
    name: "Left 4 Dead",
    clip: "/audio/sagas/left-4-dead.mp3",
    origin: "left4dead/sound/ui/gamestartup1.mp3",
  },
  "counter-strike": {
    name: "Counter-Strike",
    clip: "/audio/sagas/counter-strike.mp3",
    origin: "csgo/sound/music/valve_csgo_01/mainmenu.mp3",
    youtube: { id: "Wae5dgajn1E", title: "Counter-Strike 2" },
  },
};
