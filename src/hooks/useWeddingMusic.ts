import { useCallback, useEffect, useRef, useState } from 'react';

const START_VOLUME = 0.25;
const TARGET_VOLUME = 0.85;
const FADE_IN_DURATION_MS = 1200;

export function useWeddingMusic(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasStartedRef = useRef(false);
  const isMutedRef = useRef(false);
  const rampRafRef = useRef<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const cancelVolumeRamp = useCallback(() => {
    if (rampRafRef.current !== null) {
      window.cancelAnimationFrame(rampRafRef.current);
      rampRafRef.current = null;
    }
  }, []);

  const rampVolumeToTarget = useCallback(
    (audio: HTMLAudioElement, fromVolume: number, toVolume: number, durationMs: number) => {
      cancelVolumeRamp();
      const startTime = performance.now();

      const step = (now: number) => {
        if (!hasStartedRef.current || isMutedRef.current || audio.paused) {
          rampRafRef.current = null;
          return;
        }

        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 2);
        const nextVol = fromVolume + (toVolume - fromVolume) * eased;

        try {
          audio.volume = Math.max(0, Math.min(1, nextVol));
        } catch {
          // Ignore browsers where volume is read-only (e.g. iOS Safari)
        }

        if (progress < 1) {
          rampRafRef.current = window.requestAnimationFrame(step);
        } else {
          rampRafRef.current = null;
        }
      };

      rampRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelVolumeRamp]
  );

  // Preload audio & handle mobile tab visibility / backgrounding cleanly
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.preload = 'auto';
      audio.loop = true;
      if (audio.readyState === 0) {
        audio.load();
      }
    }

    const handleVisibilityChange = () => {
      const el = audioRef.current;
      if (!el) return;

      if (document.hidden) {
        cancelVolumeRamp();
        if (!el.paused) {
          el.pause();
        }
      } else if (hasStartedRef.current && !isMutedRef.current) {
        el.muted = false;
        try {
          el.volume = TARGET_VOLUME;
        } catch {
          // Ignore read-only volume on iOS Safari
        }
        const resumePromise = el.play();
        if (resumePromise) {
          void resumePromise.catch(() => {});
        }
      }
    };

    const handlePageHide = () => {
      const el = audioRef.current;
      if (!el) return;
      cancelVolumeRamp();
      if (!el.paused) {
        el.pause();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      cancelVolumeRamp();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      if (audio) {
        audio.pause();
      }
    };
  }, [src, cancelVolumeRamp]);

  // Synchronously triggered inside the Peacock Doors tap/click handler so iOS Safari & Android Chrome allow playback
  const startMusic = useCallback(() => {
    hasStartedRef.current = true;
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;
    audio.muted = isMutedRef.current;

    if (isMutedRef.current) return;

    try {
      audio.volume = START_VOLUME;
    } catch {
      // Ignore read-only volume on iOS Safari
    }

    const playPromise = audio.play();
    if (playPromise) {
      void playPromise.catch(() => {});
    }

    rampVolumeToTarget(audio, START_VOLUME, TARGET_VOLUME, FADE_IN_DURATION_MS);
  }, [rampVolumeToTarget]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    const audio = audioRef.current;
    if (!audio) return;

    cancelVolumeRamp();

    if (nextMuted) {
      audio.muted = true;
      if (!audio.paused) {
        audio.pause();
      }
    } else {
      audio.muted = false;
      try {
        audio.volume = TARGET_VOLUME;
      } catch {
        // Ignore read-only volume on iOS Safari
      }
      if (hasStartedRef.current && !document.hidden) {
        const playPromise = audio.play();
        if (playPromise) {
          void playPromise.catch(() => {});
        }
      }
    }
  }, [cancelVolumeRamp]);

  const handleEndedFallback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !hasStartedRef.current || isMutedRef.current || document.hidden) {
      return;
    }
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise) {
      void playPromise.catch(() => {});
    }
  }, []);

  return {
    audioRef,
    isMuted,
    startMusic,
    toggleMute,
    handleEndedFallback,
  };
}
