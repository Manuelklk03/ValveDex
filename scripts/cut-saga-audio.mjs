// Recorta un fragmento corto de la música de cada saga desde los juegos instalados (no canciones enteras). Corta por
// tramas MP3, sin recodificar. Uso: node scripts/cut-saga-audio.mjs <carpeta steamapps/common>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { openVpk } from "./lib/vpk.mjs";

const SECONDS = 25;
const root = process.argv[2];
if (!root)
  throw new Error("Uso: node scripts/cut-saga-audio.mjs <steamapps/common>");

const loose = (path) => () => readFileSync(`${root}/${path}`);
const packed = (vpk, path) => () => {
  const data = openVpk(`${root}/${vpk}`).read(path);
  if (!data) throw new Error(`${vpk}: falta ${path}`);
  return data;
};

// [saga, segundo en el que empieza, origen]
const tracks = [
  ["half-life", 0, loose("Half-Life/valve/media/Half-Life02.mp3")],
  [
    "portal",
    0,
    packed(
      "Portal/portal/portal_pak_dir.vpk",
      "sound/music/portal_still_alive.mp3",
    ),
  ],
  [
    "team-fortress",
    0,
    packed(
      "Team Fortress 2/tf/tf2_sound_misc_dir.vpk",
      "sound/ui/gamestartup1.mp3",
    ),
  ],
  ["left-4-dead", 0, loose("Left 4 Dead/left4dead/sound/ui/gamestartup1.mp3")],
  [
    "counter-strike",
    0,
    packed(
      "csgo legacy/csgo/pak01_dir.vpk",
      "sound/music/valve_csgo_01/mainmenu.mp3",
    ),
  ],
];

const BITRATES = {
  1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
};
const RATES = {
  3: [44100, 48000, 32000],
  2: [22050, 24000, 16000],
  0: [11025, 12000, 8000],
};

// Tramas MPEG Layer III del archivo, saltando las etiquetas ID3
function frames(buf) {
  let p = 0;
  if (buf.toString("latin1", 0, 3) === "ID3")
    p = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]);
  const out = [];
  while (p + 4 <= buf.length) {
    const version = (buf[p + 1] >> 3) & 3;
    const rate = RATES[version]?.[(buf[p + 2] >> 2) & 3];
    const bitrate = BITRATES[version === 3 ? 1 : 2][buf[p + 2] >> 4];
    if (buf[p] !== 0xff || (buf[p + 1] & 0xe6) !== 0xe2 || !rate || !bitrate) {
      p++;
      continue;
    }
    const samples = version === 3 ? 1152 : 576;
    const size =
      Math.floor(((samples / 8) * bitrate * 1000) / rate) +
      ((buf[p + 2] >> 1) & 1);
    out.push({ data: buf.subarray(p, p + size), seconds: samples / rate });
    p += size;
  }
  return out;
}

mkdirSync("public/audio/sagas", { recursive: true });
for (const [saga, from, read] of tracks) {
  let time = 0;
  const kept = [];
  for (const frame of frames(read())) {
    time += frame.seconds;
    if (time > from && time <= from + SECONDS) kept.push(frame.data);
  }
  if (!kept.length) throw new Error(`${saga}: sin tramas de audio`);
  const out = Buffer.concat(kept);
  writeFileSync(`public/audio/sagas/${saga}.mp3`, out);
  console.log(
    saga,
    Math.round(Math.min(SECONDS, time - from)),
    "s",
    Math.round(out.length / 1024),
    "KB",
  );
}
