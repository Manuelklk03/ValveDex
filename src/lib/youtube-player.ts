// El reproductor de YouTube (dominio sin cookies) con su API oficial, cargada solo cuando se activa el sonido
export type YouTubePlayer = {
  load: (videoId: string) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
};

type Events = {
  ready: (player: YouTubePlayer) => void;
  playing: (value: boolean) => void;
  // El vídeo que ha terminado o fallado, para no confundirlo con el que ya se ha pedido después
  ended: (videoId: string) => void;
};

type ApiPlayer = {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  getPlayerState: () => number;
  setVolume: (volume: number) => void;
  destroy: () => void;
  getVideoData: () => { video_id: string };
};

type Api = {
  Player: new (element: HTMLElement, options: object) => ApiPlayer;
};

declare global {
  interface Window {
    YT?: Api & { loaded?: number };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let loading: Promise<Api> | undefined;
function loadApi() {
  loading ??= new Promise<Api>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      loading = undefined;
      script.remove();
      reject(new Error("YouTube no responde"));
    };
    document.head.append(script);
  });
  return loading;
}

// Crea el reproductor sobre `element` y devuelve cómo quitarlo
export function createYouTubePlayer(
  element: HTMLElement,
  events: Events,
  vars: Record<string, number> = {},
) {
  let player: ApiPlayer | undefined;
  let removed = false;
  // La API sustituye el nodo que recibe: se le da uno propio para no tocar el de React
  const target = document.createElement("div");
  element.append(target);

  loadApi().then(
    (api) => {
      if (removed) return;
      player = new api.Player(target, {
        host: "https://www.youtube-nocookie.com",
        width: "200",
        height: "200",
        playerVars: { playsinline: 1, rel: 0, ...vars },
        events: {
          onReady: () => {
            if (removed) return;
            player?.setVolume(45);
            events.ready({
              load: (id) => player?.loadVideoById(id),
              play: () => player?.playVideo(),
              pause: () => player?.pauseVideo(),
              toggle: () =>
                player?.getPlayerState() === 1
                  ? player.pauseVideo()
                  : player?.playVideo(),
            });
          },
          onStateChange: ({ data }: { data: number }) => {
            if (removed || !player) return;
            events.playing(data === 1);
            if (data === 0) events.ended(player.getVideoData().video_id);
          },
          // Un vídeo retirado o no incrustable: se pasa al siguiente
          onError: () => {
            if (!removed && player)
              events.ended(player.getVideoData().video_id);
          },
        },
      });
    },
    () => {
      if (!removed) events.playing(false);
    },
  );

  return () => {
    removed = true;
    player?.destroy();
    element.replaceChildren();
  };
}
