import { useCallback, useEffect, useRef, useState } from 'react';
import { FallingPetalsCanvas } from './components/FallingPetalsCanvas';
import { HeroScratchSection } from './components/HeroScratchSection';
import { ItinerarySection } from './components/ItinerarySection';
import { MomentsSection } from './components/MomentsSection';
import {
  EntrancePhase,
  PalaceDoorEntrance,
} from './components/PalaceDoorEntrance';
import { RsvpSection } from './components/RsvpSection';
import { TraditionalPatrikaSection } from './components/TraditionalPatrikaSection';
import { WatercolorMonogramSection } from './components/WatercolorMonogramSection';
import { CeremonyId } from './data/weddingData';
import { useYouTubeMusic } from './hooks/useYouTubeMusic';
import {
  playDoorCreakSound,
  playPaperTurnSound,
  preloadDoorSound,
  unlockSoundEffects,
} from './utils/soundEffects';

const WEDDING_MUSIC_VIDEO_ID = '-gyK8nKuUOA';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getMaxScrollY(): number {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function clampScrollY(y: number): number {
  return Math.max(0, Math.min(getMaxScrollY(), y));
}

function getExactFrameOffsetTop(el: HTMLElement | null): number | null {
  if (!el) return null;
  let totalTop = 0;
  let current: HTMLElement | null = el;
  while (current) {
    totalTop += current.offsetTop;
    current = current.offsetParent as HTMLElement | null;
  }
  return clampScrollY(totalTop);
}

export default function App() {
  const [phase, setPhase] = useState<EntrancePhase>('closed');
  const [activeCeremonyId, setActiveCeremonyId] = useState<CeremonyId>('24-dec');
  const [patrikaPage, setPatrikaPage] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const [scrolledPastEntrance, setScrolledPastEntrance] = useState(false);

  // Dedicated refs for every single 100dvh full-screen frame in the presentation
  const frame1Ref = useRef<HTMLElement | null>(null);
  const frame2ARef = useRef<HTMLElement | null>(null);
  const frame2BRef = useRef<HTMLElement | null>(null);
  const frame3Ref = useRef<HTMLElement | null>(null);
  const frame4ARef = useRef<HTMLElement | null>(null);
  const frame4BRef = useRef<HTMLElement | null>(null);
  const frame5Ref = useRef<HTMLElement | null>(null);
  const frame6ARef = useRef<HTMLElement | null>(null);
  const frame6BRef = useRef<HTMLElement | null>(null);
  const frame6CRef = useRef<HTMLElement | null>(null);
  const frame7Ref = useRef<HTMLElement | null>(null);

  const { hostRef: ytMusicHostRef, startMusic } = useYouTubeMusic(
    WEDDING_MUSIC_VIDEO_ID
  );

  // Preload real recorded heavy wooden door opening audio immediately on page mount
  useEffect(() => {
    preloadDoorSound();
  }, []);

  // Lock body scroll during closed door & 3s fly-through, unlock immediately on serene arrival
  useEffect(() => {
    if (phase !== 'arrived') {
      document.body.style.overflow = 'hidden';
      window.scrollTo({ top: 0, behavior: 'auto' });
      setScrolledPastEntrance(false);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  // Enable subtle CSS scroll-snapping (snap-y snap-proximity) ONLY after the auto-tour completes or is cancelled manually
  useEffect(() => {
    const html = document.documentElement;
    if (phase === 'arrived' && !tourActive) {
      html.classList.add('scroll-snap-frames');
    } else {
      html.classList.remove('scroll-snap-frames');
    }
    return () => {
      html.classList.remove('scroll-snap-frames');
    };
  }, [phase, tourActive]);

  // Keep pink rose petals strictly on lower sections so the Save-the-Date courtyard shows only golden embers
  useEffect(() => {
    if (phase !== 'arrived') return;

    const handleScroll = () => {
      setScrolledPastEntrance(window.scrollY > window.innerHeight * 0.65);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [phase]);

  // Master Choreographed Auto-Scroll & Slideshow Timeline across all 11 dedicated 100dvh frames.
  // Scrolls smoothly (1.0s cubic ease-in-out) directly to each frame's exact offsetTop.
  // Smart Manual Override Guard cancels immediately on any wheel, touch, pointer, or scroll key input.
  useEffect(() => {
    if (phase !== 'arrived') return;

    let cancelled = false;
    let rafId = 0;
    let activeTimeoutId = 0;
    let resolvePendingWait: ((ok: boolean) => void) | null = null;
    let resolvePendingScroll: ((ok: boolean) => void) | null = null;

    setTourActive(true);

    const restoreScrollBehavior = () => {
      document.documentElement.style.scrollBehavior = '';
    };

    const cancelTour = () => {
      if (cancelled) return;
      cancelled = true;
      setTourActive(false);

      if (activeTimeoutId) {
        window.clearTimeout(activeTimeoutId);
        activeTimeoutId = 0;
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (resolvePendingWait) {
        const fn = resolvePendingWait;
        resolvePendingWait = null;
        fn(false);
      }
      if (resolvePendingScroll) {
        const fn = resolvePendingScroll;
        resolvePendingScroll = null;
        fn(false);
      }

      restoreScrollBehavior();
      removeOverrideGuards();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        cancelTour();
      }
    };

    const removeOverrideGuards = () => {
      window.removeEventListener('wheel', cancelTour);
      window.removeEventListener('touchstart', cancelTour);
      window.removeEventListener('touchmove', cancelTour);
      window.removeEventListener('pointerdown', cancelTour);
      window.removeEventListener('keydown', onKeyDown);
    };

    window.addEventListener('wheel', cancelTour, { passive: true });
    window.addEventListener('touchstart', cancelTour, { passive: true });
    window.addEventListener('touchmove', cancelTour, { passive: true });
    window.addEventListener('pointerdown', cancelTour, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    const wait = (ms: number): Promise<boolean> => {
      if (cancelled) return Promise.resolve(false);
      return new Promise((resolve) => {
        resolvePendingWait = resolve;
        activeTimeoutId = window.setTimeout(() => {
          activeTimeoutId = 0;
          resolvePendingWait = null;
          resolve(!cancelled);
        }, ms);
      });
    };

    const smoothScrollToFrame = (
      ref: React.RefObject<HTMLElement | null>,
      durationMs = 1000
    ): Promise<boolean> => {
      const targetY = getExactFrameOffsetTop(ref.current);
      if (cancelled || targetY === null) return Promise.resolve(!cancelled);

      const startY = window.scrollY;
      const distance = targetY - startY;

      if (Math.abs(distance) <= 1) {
        return Promise.resolve(true);
      }

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion) {
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, targetY);
        restoreScrollBehavior();
        return Promise.resolve(true);
      }

      return new Promise((resolve) => {
        resolvePendingScroll = resolve;
        const startTime = performance.now();
        document.documentElement.style.scrollBehavior = 'auto';

        const step = (now: number) => {
          if (cancelled) {
            rafId = 0;
            restoreScrollBehavior();
            if (resolvePendingScroll) {
              const fn = resolvePendingScroll;
              resolvePendingScroll = null;
              fn(false);
            }
            return;
          }

          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          const eased = easeInOutCubic(progress);
          window.scrollTo(0, startY + distance * eased);

          if (progress < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            rafId = 0;
            restoreScrollBehavior();
            if (resolvePendingScroll) {
              const fn = resolvePendingScroll;
              resolvePendingScroll = null;
              fn(true);
            }
          }
        };

        rafId = window.requestAnimationFrame(step);
      });
    };

    const runGuidedTour = async () => {
      // Reset interactive states cleanly at tour start
      setPatrikaPage(0);
      setActiveCeremonyId('24-dec');

      // FRAME 1 — Temple Save-the-Date Hero: 2.1s staggered entrance reveal + 4.5s admire hold
      if (!(await wait(6600))) return;

      // FRAME 2A — Garlands & P & P Wreath: Scroll (1.0s) -> Hold 2.5s
      if (!(await smoothScrollToFrame(frame2ARef, 1000))) return;
      if (!(await wait(2500))) return;

      // FRAME 2B — Parents' Invitation: Scroll (1.0s) -> Hold 3.5s
      if (!(await smoothScrollToFrame(frame2BRef, 1000))) return;
      if (!(await wait(3500))) return;

      // FRAME 3 — The Wedding Patrika 3D Flipbook: Scroll (1.0s) -> Page 1 (3s) -> Page 2 + SFX (3s) -> Page 3 + SFX (3s)
      if (!(await smoothScrollToFrame(frame3Ref, 1000))) return;
      if (!(await wait(3000))) return;

      if (cancelled) return;
      playPaperTurnSound();
      setPatrikaPage(1);
      if (!(await wait(3000))) return;

      if (cancelled) return;
      playPaperTurnSound();
      setPatrikaPage(2);
      if (!(await wait(3000))) return;

      // FRAME 4A — Watercolor Couple Portrait: Scroll (1.0s) -> Hold 2.5s
      if (!(await smoothScrollToFrame(frame4ARef, 1000))) return;
      if (!(await wait(2500))) return;

      // FRAME 4B — Muhurtham & Jackpot Countdown: Scroll (1.0s) -> Hold 3.5s
      if (!(await smoothScrollToFrame(frame4BRef, 1000))) return;
      if (!(await wait(3500))) return;

      // FRAME 5 — Full-Screen 3 Ceremony Arches: Scroll (1.0s) -> Haldi (3s) -> Bale Sastra (0.75s + 3s) -> Muhurtham (0.75s + 3s)
      setActiveCeremonyId('24-dec');
      if (!(await smoothScrollToFrame(frame5Ref, 1000))) return;
      if (!(await wait(3000))) return;

      if (cancelled) return;
      setActiveCeremonyId('25-dec');
      if (!(await wait(3750))) return;

      if (cancelled) return;
      setActiveCeremonyId('27-dec');
      if (!(await wait(3750))) return;

      // FRAME 6A — Moments Together Photo 1 ("Laughter by the Water"): Scroll (1.0s) -> Hold 2.8s
      if (!(await smoothScrollToFrame(frame6ARef, 1000))) return;
      if (!(await wait(2800))) return;

      // FRAME 6B — Moments Together Photo 2 ("On Heritage Steps"): Scroll (1.0s) -> Hold 2.8s
      if (!(await smoothScrollToFrame(frame6BRef, 1000))) return;
      if (!(await wait(2800))) return;

      // FRAME 6C — Moments Together Photo 3 ("Bound by Grace"): Scroll (1.0s) -> Hold 2.8s
      if (!(await smoothScrollToFrame(frame6CRef, 1000))) return;
      if (!(await wait(2800))) return;

      // FRAME 7 — Blessings & Swaying Temple Footer Finale: Scroll (1.0s)
      if (!(await smoothScrollToFrame(frame7Ref, 1000))) return;

      if (!cancelled) {
        setTourActive(false);
        removeOverrideGuards();
      }
    };

    void runGuidedTour();

    return () => {
      cancelTour();
    };
  }, [phase]);

  const handleStartFlyThrough = useCallback(() => {
    unlockSoundEffects();
    playDoorCreakSound();
    startMusic();
    setPhase('flying');
  }, [startMusic]);

  const handleArrived = useCallback(() => {
    setPhase('arrived');
  }, []);

  return (
    <div
      className={`relative w-full bg-surface-container-low text-on-surface scrollbar-none ${
        phase !== 'arrived'
          ? 'h-[100dvh] overflow-hidden'
          : 'min-h-[100dvh] overflow-x-clip'
      }`}
    >
      {/* Hidden pre-initialized 1x1 YouTube IFrame Player for background wedding music */}
      <div
        ref={ytMusicHostRef}
        aria-hidden="true"
        className="yt-hidden-audio-host"
      />

      {/* Ambient 60fps rose petals & golden sparkles on lower sections (golden embers handle Save-the-Date) */}
      {phase === 'arrived' && scrolledPastEntrance && (
        <FallingPetalsCanvas
          active
          petalCount={14}
          sparkleCount={18}
          className="pointer-events-none fixed inset-0 z-30 h-full w-full"
        />
      )}

      {/* Full-bleed 3-Layer Palace Door -> Sandstone Archway Fly-Through -> Temple Save-the-Date */}
      <div className="w-full max-w-md md:max-w-4xl mx-auto bg-surface paper-texture-ivory border-x border-outline-variant/45 flex flex-col scrollbar-none">
        <PalaceDoorEntrance
          phase={phase}
          onStartFlyThrough={handleStartFlyThrough}
          onArrived={handleArrived}
          frameRef={frame1Ref}
        />

        {/* 10 dedicated 100dvh full-screen invitation frames cleanly unlocked after arrival */}
        {phase === 'arrived' && (
          <main className="w-full flex flex-col">
            <WatercolorMonogramSection
              garlandFrameRef={frame2ARef}
              inviteFrameRef={frame2BRef}
            />
            <TraditionalPatrikaSection
              currentPage={patrikaPage}
              onPageChange={setPatrikaPage}
              frameRef={frame3Ref}
            />
            <HeroScratchSection
              portraitFrameRef={frame4ARef}
              countdownFrameRef={frame4BRef}
            />
            <ItinerarySection
              activeCeremonyId={activeCeremonyId}
              onSelectCeremony={setActiveCeremonyId}
              tourControlled={tourActive}
              frameRef={frame5Ref}
            />
            <MomentsSection
              frame1Ref={frame6ARef}
              frame2Ref={frame6BRef}
              frame3Ref={frame6CRef}
            />
            <RsvpSection frameRef={frame7Ref} />
          </main>
        )}
      </div>
    </div>
  );
}
