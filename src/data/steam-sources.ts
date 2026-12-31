import type { Source } from "@/domain/source";

// Página de Steam de cada juego instalado: fuente de las imágenes propias hechas con sus archivos
export const steamSources: Record<string, Source> = {
  "half-life": {
    title: "Half-Life en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/70/HalfLife/",
    kind: "official",
  },
  "half-life-opposing-force": {
    title: "Half-Life: Opposing Force en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/50/HalfLife_Opposing_Force/",
    kind: "official",
  },
  "half-life-blue-shift": {
    title: "Half-Life: Blue Shift en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/130/HalfLife_Blue_Shift/",
    kind: "official",
  },
  "half-life-2": {
    title: "Half-Life 2 en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/220/HalfLife_2/",
    kind: "official",
  },
  "half-life-2-episode-one": {
    title: "Half-Life 2: Episode One en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/380/HalfLife_2_Episode_One/",
    kind: "official",
  },
  "half-life-2-episode-two": {
    title: "Half-Life 2: Episode Two en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/420/HalfLife_2_Episode_Two/",
    kind: "official",
  },
  "left-4-dead": {
    title: "Left 4 Dead en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/500/Left_4_Dead/",
    kind: "official",
  },
  "left-4-dead-2": {
    title: "Left 4 Dead 2 en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/550/Left_4_Dead_2/",
    kind: "official",
  },
  portal: {
    title: "Portal en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/400/Portal/",
    kind: "official",
  },
  "portal-2": {
    title: "Portal 2 en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/620/Portal_2/",
    kind: "official",
  },
  "counter-strike-source": {
    title: "Counter-Strike: Source en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/240/CounterStrike_Source/",
    kind: "official",
  },
  "counter-strike-global-offensive": {
    title: "Counter-Strike: Global Offensive en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/730/CounterStrike_2/",
    kind: "official",
  },
  "counter-strike-2": {
    title: "Counter-Strike 2 en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/730/CounterStrike_2/",
    kind: "official",
  },
  "team-fortress-classic": {
    title: "Team Fortress Classic en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/20/Team_Fortress_Classic/",
    kind: "official",
  },
  "counter-strike": {
    title: "Counter-Strike en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/10/CounterStrike/",
    kind: "official",
  },
  "counter-strike-condition-zero": {
    title: "Counter-Strike: Condition Zero en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/80/CounterStrike_Condition_Zero/",
    kind: "official",
  },
  "counter-strike-condition-zero-deleted-scenes": {
    title: "Condition Zero: Deleted Scenes en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/80/CounterStrike_Condition_Zero/",
    kind: "official",
  },
  "team-fortress-2": {
    title: "Team Fortress 2 en Steam (archivos del juego)",
    url: "https://store.steampowered.com/app/440/Team_Fortress_2/",
    kind: "official",
  },
};
