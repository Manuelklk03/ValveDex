// Vídeos oficiales de Valve: «Meet the Team» (enlazados desde la web de Team Fortress 2) y los tráileres que la
// propia tienda de Steam publica en la página de cada juego
export type Trailer = {
  gameId: string;
  title: string;
  src: string;
  poster: string;
  page: string;
};

export type YoutubeVideo = { title: string; youtubeId: string };

export const meetTheTeam: Record<string, YoutubeVideo> = {
  "tf-scout": { title: "Meet the Scout", youtubeId: "geNMz0J9TEQ" },
  "tf-soldier": { title: "Meet the Soldier", youtubeId: "h42d0WHRSck" },
  "tf-pyro": { title: "Meet the Pyro", youtubeId: "WUhOnX8qt3I" },
  "tf-demoman": { title: "Meet the Demoman", youtubeId: "han3AfjH210" },
  "tf-heavy": { title: "Meet the Heavy", youtubeId: "jHgZh4GV9G0" },
  "tf-engineer": { title: "Meet the Engineer", youtubeId: "SNgNBsCI4EA" },
  "tf-medic": { title: "Meet the Medic", youtubeId: "36lSzUMBJnc" },
  "tf-sniper": { title: "Meet the Sniper", youtubeId: "9NZDwZbyDus" },
  "tf-spy": { title: "Meet the Spy", youtubeId: "OR4N5OhcY9s" },
};

export const gameTrailers: Trailer[] = [
  {
    gameId: "half-life-2",
    title: "Half-Life 2 Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/220/786885/faaab313be3601c35e8790f0eb2f6b32e5eda63b/1749861546/hls_264_master.m3u8?t=1732069594",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/257074217/2a5d40f3f7cd4a644849a7dae7ee9f9d7fb2074d/movie_600x337.jpg?t=1732069594",
    page: "https://store.steampowered.com/app/220/HalfLife_2/",
  },
  {
    gameId: "half-life-2-episode-one",
    title: "Half-Life 2: Episode One Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/380/293/6a9f72900fb6c9161e01f8344712153f6bc23ce9/1751245929/hls_264_master.m3u8?t=1447350846",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/905/movie.jpg?t=1447350846",
    page: "https://store.steampowered.com/app/380/HalfLife_2_Episode_One/",
  },
  {
    gameId: "half-life-2-episode-two",
    title: "Half-Life 2: Episode Two Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/420/295/f4eb104af79d62dd6c68fa33009c0bea8ebfe07f/1751245929/hls_264_master.m3u8?t=1447350848",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/916/movie.jpg?t=1447350848",
    page: "https://store.steampowered.com/app/420/HalfLife_2_Episode_Two/",
  },
  {
    gameId: "half-life-alyx",
    title: "Half-Life: Alyx Announce Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/546560/253732/6dc0a5b4a9f2bb0ea9e74ea2bdd4647eb09e1f4d/1749861541/hls_264_master.m3u8?t=1762986581",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/256767815/movie.293x165.jpg?t=1762986581",
    page: "https://store.steampowered.com/app/546560/HalfLife_Alyx/",
  },
  {
    gameId: "half-life-alyx",
    title: "Half-Life: Alyx Gameplay 1",
    src: "https://video.akamai.steamstatic.com/store_trailers/546560/269742/acb68750c3e97fa6a239a068e070c9be3811616b/1749861541/hls_264_master.m3u8?t=1762986583",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/256776744/movie.293x165.jpg?t=1762986583",
    page: "https://store.steampowered.com/app/546560/HalfLife_Alyx/",
  },
  {
    gameId: "counter-strike-2",
    title: "Launch Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/730/612468/aa5a28c78f12232e6b6839034550c28b162fad3e/1748810724/hls_264_master.m3u8?t=1696005467",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/256972298/movie.293x165.jpg?t=1696005467",
    page: "https://store.steampowered.com/app/730/CounterStrike_2/",
  },
  {
    gameId: "team-fortress-2",
    title: "Jungle Inferno",
    src: "https://video.akamai.steamstatic.com/store_trailers/440/129304/a9d97ffaf28cac468369400c12abe442a7b688b2/1749861261/hls_264_master.m3u8?t=1682961253",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/256698790/movie.293x165.jpg?t=1682961253",
    page: "https://store.steampowered.com/app/440/Team_Fortress_2/",
  },
  {
    gameId: "team-fortress-2",
    title: "Team Fortress 2 Trailer 2",
    src: "https://video.akamai.steamstatic.com/store_trailers/440/393/c904e24c94bdea912a900a3210da17e2d7d64fe9/1749861208/hls_264_master.m3u8?t=1682961246",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/931/movie.jpg?t=1682961246",
    page: "https://store.steampowered.com/app/440/Team_Fortress_2/",
  },
  {
    gameId: "team-fortress-2",
    title: "Mann vs. Machine - The Sound of Medicine",
    src: "https://video.akamai.steamstatic.com/store_trailers/440/15532/067441b3fb41b75e0293c99aef6ae9bbb3a9fa79/1749861261/hls_264_master.m3u8?t=1682961260",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2030252/movie.293x165.jpg?t=1682961260",
    page: "https://store.steampowered.com/app/440/Team_Fortress_2/",
  },
  {
    gameId: "left-4-dead",
    title: "Left 4 Dead Intro (English)",
    src: "https://video.akamai.steamstatic.com/store_trailers/500/1450/fc6c384084c9c9bfc440d428173e0c6a028983b2/1749861559/hls_264_master.m3u8?t=1682697415",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5141/movie.jpg?t=1682697415",
    page: "https://store.steampowered.com/app/500/Left_4_Dead/",
  },
  {
    gameId: "left-4-dead-2",
    title: "Left 4 Dead 2 - TV Spot 2",
    src: "https://video.akamai.steamstatic.com/store_trailers/550/2835/ca3dc2781658e9eaa5129781204f7b126f04ecf7/1749861554/hls_264_master.m3u8?t=1447352698",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5489/movie.jpg?t=1447352698",
    page: "https://store.steampowered.com/app/550/Left_4_Dead_2/",
  },
  {
    gameId: "left-4-dead-2",
    title: "Left 4 Dead 2 Teaser",
    src: "https://video.akamai.steamstatic.com/store_trailers/550/2063/5a66ec1afd41bc64a8a84354bd9755acdb83b75e/1750107723/hls_264_master.m3u8?t=1447352170",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5268/movie.jpg?t=1447352170",
    page: "https://store.steampowered.com/app/550/Left_4_Dead_2/",
  },
  {
    gameId: "portal",
    title: "Portal Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/400/336/858d7ae015068388644e14742bd90801fbb8a805/1750108766/hls_264_master.m3u8?t=1682715059",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/922/movie.jpg?t=1682715059",
    page: "https://store.steampowered.com/app/400/Portal/",
  },
  {
    gameId: "portal-2",
    title: "Portal 2 E3 Demo (Excursion Funnels)",
    src: "https://video.akamai.steamstatic.com/store_trailers/620/3746/0f4bee66d490b637707ac4fca3e850f2cc2d3b2a/1750108721/hls_264_master.m3u8?t=1682715616",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/5787/movie.293x165.jpg?t=1682715616",
    page: "https://store.steampowered.com/app/620/Portal_2/",
  },
  {
    gameId: "portal-2",
    title: "Portal 2 Remix Trailer",
    src: "https://video.akamai.steamstatic.com/store_trailers/620/5096/2bbd128dd4e1d90aa6f688fb91e6665a301f48c5/1750108756/hls_264_master.m3u8?t=1683129612",
    poster:
      "https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/80822/movie.293x165.jpg?t=1683129612",
    page: "https://store.steampowered.com/app/620/Portal_2/",
  },
];

// La tienda ya no tiene página de Global Offensive: este es el del canal de Valve
export const youtubeTrailers: (YoutubeVideo & { gameId: string })[] = [
  {
    gameId: "counter-strike-global-offensive",
    title: "Counter-Strike: Global Offensive Trailer",
    youtubeId: "edYCtaNueQY",
  },
];
