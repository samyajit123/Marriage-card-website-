import { useCallback, useEffect, useRef } from 'react';

interface YTPlayerVars {
  autoplay?: 0 | 1;
  controls?: 0 | 1;
  disablekb?: 0 | 1;
  fs?: 0 | 1;
  iv_load_policy?: 1 | 3;
  loop?: 0 | 1;
  origin?: string;
  playlist?: string;
  playsinline?: 0 | 1;
  rel?: 0 | 1;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

interface YTPlayerEvent {
  target: YTPlayerInstance;
  data?: number;
}

interface YTPlayerOptions {
  height?: string | number;
  width?: string | number;
  videoId: string;
  playerVars?: YTPlayerVars;
  events?: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTPlayerEvent) => void;
  };
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: YTPlayerOptions
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YOUTUBE_API_SRC = 'https://www.youtube.com/iframe_api';
const DEFAULT_VOLUME = 85;
const YT_STATE_ENDED = 0;

let apiReadyCallbacks: Array<() => void> = [];
let apiScriptRequested = false;

function onYouTubeApiReady(callback: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  if (window.YT && typeof window.YT.Player === 'function') {
    callback();
    return () => {};
  }

  apiReadyCallbacks.push(callback);

  if (!apiScriptRequested) {
    apiScriptRequested = true;
    const previousReady = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') {
        previousReady();
      }
      const queued = apiReadyCallbacks;
      apiReadyCallbacks = [];
      queued.forEach((fn) => fn());
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${YOUTUBE_API_SRC}"]`
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.src = YOUTUBE_API_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  }

  return () => {
    apiReadyCallbacks = apiReadyCallbacks.filter((fn) => fn !== callback);
  };
}

export function useYouTubeMusic(videoId: string) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const isReadyRef = useRef(false);
  const shouldPlayRef = useRef(false);

  useEffect(() => {
    let disposed = false;
    const hostEl = hostRef.current;

    const initPlayer = () => {
      if (disposed || !hostEl || !window.YT?.Player) return;

      hostEl.replaceChildren();
      const mountNode = document.createElement('div');
      hostEl.appendChild(mountNode);

      const playerVars: YTPlayerVars = {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        loop: 1,
        playlist: videoId,
        playsinline: 1,
        rel: 0,
      };

      if (window.location?.origin && window.location.origin !== 'null') {
        playerVars.origin = window.location.origin;
      }

      playerRef.current = new window.YT.Player(mountNode, {
        height: '200',
        width: '200',
        videoId,
        playerVars,
        events: {
          onReady: (event) => {
            if (disposed) return;
            isReadyRef.current = true;
            try {
              event.target.setVolume(DEFAULT_VOLUME);
              if (shouldPlayRef.current && !document.hidden) {
                event.target.unMute();
                event.target.setVolume(DEFAULT_VOLUME);
                event.target.playVideo();
              }
            } catch {
              // Ignore transient player API errors on restricted browsers
            }
          },
          onStateChange: (event) => {
            if (disposed) return;
            const endedState = window.YT?.PlayerState?.ENDED ?? YT_STATE_ENDED;
            if (
              event.data === endedState &&
              shouldPlayRef.current &&
              !document.hidden
            ) {
              try {
                event.target.playVideo();
              } catch {
                // Ignore playback errors
              }
            }
          },
        },
      });
    };

    const unsubscribeReady = onYouTubeApiReady(initPlayer);

    const handleVisibilityChange = () => {
      const player = playerRef.current;
      if (!player || !isReadyRef.current) return;

      try {
        if (document.hidden) {
          player.pauseVideo();
        } else if (shouldPlayRef.current) {
          player.unMute();
          player.setVolume(DEFAULT_VOLUME);
          player.playVideo();
        }
      } catch {
        // Ignore visibility transition errors
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      disposed = true;
      unsubscribeReady();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      isReadyRef.current = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        playerRef.current = null;
      }
      if (hostEl) {
        hostEl.replaceChildren();
      }
    };
  }, [videoId]);

  // Triggered synchronously inside the Peacock Doors click/tap handler for mobile autoplay compliance
  const startMusic = useCallback(() => {
    shouldPlayRef.current = true;
    const player = playerRef.current;
    if (!player) return;

    try {
      player.unMute();
      player.setVolume(DEFAULT_VOLUME);
      player.playVideo();
    } catch {
      // If player is still initializing, onReady will immediately trigger playback via shouldPlayRef
    }
  }, []);

  return { hostRef, startMusic };
}
