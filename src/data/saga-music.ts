// Música de cada juego: subidas oficiales de YouTube (canales «Topic», Valve y Valve Studio Orchestra). Donde no hay, un
// fragmento corto recortado del juego (scripts/cut-saga-audio.mjs, public/audio/sagas). © Valve
export type Track =
  | { title: string; id: string }
  | { title: string; clip: string; origin: string };

export const sagaNames: Record<string, string> = {
  "half-life": "Half-Life",
  portal: "Portal",
  "team-fortress": "Team Fortress",
  "left-4-dead": "Left 4 Dead",
  "counter-strike": "Counter-Strike",
};

export const valveTracks: Track[] = [
  { id: "4xzCroUOj2U", title: "Valve Theme (Extended)" },
  { id: "SqZvMbLOkgo", title: "Triage at Dawn" },
  { id: "-JZLqTnZZlY", title: "Still Alive" },
  { id: "rEaWZ2DDJ8k", title: "Team Fortress 2" },
  { id: "Wae5dgajn1E", title: "Counter-Strike 2" },
];

// Clave: «universo/juego» como en la dirección. Un juego sin lista oye las de su universo
export const gameTracks: Record<string, Track[]> = {
  "half-life/half-life": [
    { id: "4xzCroUOj2U", title: "Valve Theme (Extended)" },
    { id: "--ZtPjR0NjM", title: "Klaxon Beat" },
    { id: "2ZwDAGPx1fA", title: "CP Violation" },
    { id: "dfZ-InbGuFQ", title: "Nuclear Mission Jam" },
    { id: "AdRyMSANpIQ", title: "Credits Closing Theme" },
    { id: "sUptdTQiY3o", title: "Sirens In The Distance" },
    { id: "8lUD6t1YYhE", title: "Vague Voices" },
  ],
  "half-life/half-life-2": [
    { id: "SqZvMbLOkgo", title: "Triage at Dawn" },
    { id: "3rjm9-0NY4I", title: "Apprehension and Evasion" },
    { id: "sQYpMg_EeoY", title: "LG Orbifold" },
    { id: "_ZaeKhITDWw", title: "Hazardous Environments" },
    { id: "9bqLO9m2FzU", title: "You're Not Supposed to Be Here" },
    { id: "iv1Sd_G-mLY", title: "Our Resurrected Teleport" },
  ],
  "half-life/episode-one": [
    { id: "4OMS2TJgtd4", title: "Self Destruction" },
    { id: "fRLezIv1Y74", title: "Darkness at Noon" },
    { id: "qEZLUtT0Ja8", title: "Disrupted Original" },
  ],
  "half-life/episode-two": [
    { id: "MQPEWDUvjLI", title: "Vortal Combat" },
    { id: "H2JEkR5c56U", title: "Eine Kleiner Elevatormuzik" },
    { id: "3RcxreX72So", title: "Last Legs" },
    { id: "_IDGruhoVEo", title: "Sector Sweep" },
  ],
  "half-life/alyx": [
    { id: "uY0pUyo8eUs", title: "Coetaneous Entanglement" },
    { id: "rCZz3w_0ZkE", title: "Gravity Perforation Detail" },
    { id: "QQFumg9ESXo", title: "Anti-Citizen" },
  ],
  "portal/portal": [
    { id: "-JZLqTnZZlY", title: "Still Alive" },
    { id: "bQLwccarOmo", title: "Subject Name Here" },
    { id: "E0tQJKhyJ18", title: "Self Esteem Fund" },
    { id: "i5eBw9yaI5E", title: "4000 Degrees Kelvin" },
  ],
  "portal/portal-2": [
    { id: "QHPNAQHVXZE", title: "The Future Starts With You" },
    { id: "_Zxx9V0wSCY", title: "You Can't Escape, You Know" },
  ],
  "team-fortress/team-fortress-2": [
    { id: "rEaWZ2DDJ8k", title: "Team Fortress 2" },
    { id: "4bpdu_pRrL4", title: "Right Behind You" },
    { id: "2lKEJlDQrXU", title: "Rocket Jump Waltz" },
    { id: "TQzkFv0hqqo", title: "Playing With Danger" },
    { id: "xngw_nwl4sc", title: "More Gun" },
    { id: "u8Lb9cLxKN4", title: "Faster Than a Speeding Bullet" },
  ],
  "counter-strike/counter-strike-global-offensive": [
    { id: "EAjMLGyHbsY", title: "Game Time" },
  ],
  "counter-strike/counter-strike-2": [
    { id: "Wae5dgajn1E", title: "Counter-Strike 2" },
  ],
  // Sin subida oficial: el fragmento recortado del juego
  "left-4-dead/left-4-dead": [
    {
      title: "Left 4 Dead",
      clip: "/audio/sagas/left-4-dead.mp3",
      origin: "left4dead/sound/ui/gamestartup1.mp3",
    },
  ],
};
