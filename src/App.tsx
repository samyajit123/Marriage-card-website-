import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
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

// 18 slow-drifting ambient golden bokeh light motes floating outside the centered royal card on desktop (> 640px)
const DESKTOP_BOKEH_MOTES = [
  { id: 1, left: '4%', top: '12%', size: 10, dur: '13s', delay: '-2s', dx: '18px', dy: '-24px', min: 0.14, max: 0.45 },
  { id: 2, left: '11%', top: '28%', size: 18, dur: '17s', delay: '-6s', dx: '-14px', dy: '-28px', min: 0.1, max: 0.34 },
  { id: 3, left: '7%', top: '49%', size: 8, dur: '11.5s', delay: '-4s', dx: '12px', dy: '-18px', min: 0.18, max: 0.55 },
  { id: 4, left: '16%', top: '67%', size: 14, dur: '15s', delay: '-9s', dx: '20px', dy: '-26px', min: 0.12, max: 0.4 },
  { id: 5, left: '6%', top: '84%', size: 12, dur: '14s', delay: '-1.5s', dx: '-12px', dy: '-22px', min: 0.15, max: 0.48 },
  { id: 6, left: '22%', top: '16%', size: 7, dur: '10.8s', delay: '-7.5s', dx: '14px', dy: '-20px', min: 0.2, max: 0.56 },
  { id: 7, left: '25%', top: '42%', size: 22, dur: '19s', delay: '-11s', dx: '-16px', dy: '-24px', min: 0.08, max: 0.26 },
  { id: 8, left: '20%', top: '79%', size: 9, dur: '12.4s', delay: '-5.2s', dx: '16px', dy: '-19px', min: 0.16, max: 0.5 },
  { id: 9, left: '13%', top: '8%', size: 6, dur: '9.8s', delay: '-3.1s', dx: '10px', dy: '-16px', min: 0.2, max: 0.58 },
  { id: 10, left: '76%', top: '14%', size: 16, dur: '16.5s', delay: '-4.8s', dx: '-18px', dy: '-26px', min: 0.1, max: 0.36 },
  { id: 11, left: '84%', top: '26%', size: 9, dur: '12s', delay: '-8.2s', dx: '12px', dy: '-20px', min: 0.18, max: 0.54 },
  { id: 12, left: '91%', top: '10%', size: 12, dur: '14.6s', delay: '-1.8s', dx: '-14px', dy: '-22px', min: 0.14, max: 0.44 },
  { id: 13, left: '79%', top: '48%', size: 24, dur: '20s', delay: '-12s', dx: '16px', dy: '-28px', min: 0.08, max: 0.24 },
  { id: 14, left: '92%', top: '44%', size: 8, dur: '11.2s', delay: '-6.4s', dx: '-10px', dy: '-18px', min: 0.18, max: 0.56 },
  { id: 15, left: '86%', top: '66%', size: 14, dur: '15.4s', delay: '-3.6s', dx: '-16px', dy: '-24px', min: 0.12, max: 0.42 },
  { id: 16, left: '74%', top: '82%', size: 10, dur: '13.2s', delay: '-9.4s', dx: '14px', dy: '-22px', min: 0.16, max: 0.48 },
  { id: 17, left: '94%', top: '80%', size: 18, dur: '18s', delay: '-5.7s', dx: '-15px', dy: '-26px', min: 0.1, max: 0.34 },
  { id: 18, left: '82%', top: '91%', size: 7, dur: '10.6s', delay: '-2.9s', dx: '12px', dy: '-18px', min: 0.2, max: 0.58 },
] as const;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getExactContainerOffsetTop(
  el: HTMLElement | null,
  container: HTMLElement | null
): number | null {
  if (!el || !container) return null;
  const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
  const elRect = el.getBoundingClientRect();
  const containerRect = container.getBoundingClientRect();
  const rawTop = elRect.top - containerRect.top + container.scrollTop;
  return Math.max(0, Math.min(maxScroll, rawTop));
}

export default function App() {
  const [phase, setPhase] = useState<EntrancePhase>('closed');
  const [activeCeremonyId, setActiveCeremonyId] = useState<CeremonyId>('24-dec');
  const [patrikaPage, setPatrikaPage] = useState(0);
  const [tourActive, setTourActive] = useState(false);
  const [scrolledPastEntrance, setScrolledPastEntrance] = useState(false);

  // Dedicated internal scroll viewport inside the centered royal card
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Dedicated refs for every single full-card frame in the presentation
  const frame1Ref = useRef<HTMLElement | null>(null);
  const frame2Ref = useRef<HTMLElement | null>(null);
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

  // Lock page & internal scroll container at top during closed door & 3D pillar fly-through
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const container = scrollContainerRef.current;
    if (phase !== 'arrived') {
      if (container) container.scrollTop = 0;
      setScrolledPastEntrance(false);
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  // Keep pink rose petals strictly on lower sections so Section 1 shows its bespoke archway petals & hummingbirds
  useEffect(() => {
    if (phase !== 'arrived') return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrolledPastEntrance(container.scrollTop > container.clientHeight * 0.65);
    };

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [phase]);

  // Master Choreographed Auto-Scroll & Slideshow Timeline across all 11 dedicated frames.
  // Keeps scroll-snap-type: none and scroll-behavior: auto while running so requestAnimationFrame
  // scrolls smoothly at 60fps inside the centered card container, re-enabling snap-proximity after.
  useEffect(() => {
    if (phase !== 'arrived') return;
    const container = scrollContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let rafId = 0;
    let activeTimeoutId = 0;
    let resolvePendingWait: ((ok: boolean) => void) | null = null;
    let resolvePendingScroll: ((ok: boolean) => void) | null = null;

    setTourActive(true);
    container.classList.add('tour-scrolling');
    container.classList.remove('scroll-snap-frames');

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
      // Compute startScrollTop and targetOffsetTop ONCE before entering requestAnimationFrame (zero layout thrashing)
      const targetY = getExactContainerOffsetTop(ref.current, container);
      if (cancelled || targetY === null) return Promise.resolve(!cancelled);

      const startY = container.scrollTop;
      const distance = targetY - startY;

      if (Math.abs(distance) <= 1) {
        return Promise.resolve(true);
      }

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion) {
        container.scrollTop = targetY;
        return Promise.resolve(true);
      }

      return new Promise((resolve) => {
        resolvePendingScroll = resolve;
        const startTime = performance.now();

        const step = (now: number) => {
          if (cancelled) {
            rafId = 0;
            if (resolvePendingScroll) {
              const fn = resolvePendingScroll;
              resolvePendingScroll = null;
              fn(false);
            }
            return;
          }

          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          container.scrollTop = startY + distance * easeInOutCubic(progress);

          if (progress < 1) {
            rafId = window.requestAnimationFrame(step);
          } else {
            rafId = 0;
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

      // FRAME 1 — Royal Palace Archway Hero: 3.5s calligraphy & archway choreography + 4.5s admire hold
      if (!(await wait(8000))) return;

      // FRAME 2 — Unified Garlands, || ಓಂ ಗಣೇಶಾಯ ನಮಃ || & Parents' Invitation: Scroll (1.1s) -> Hold 4.5s
      if (!(await smoothScrollToFrame(frame2Ref, 1100))) return;
      if (!(await wait(4500))) return;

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

      // FRAME 5 — Full-Screen 3 Ceremony Arches: Scroll (1.0s) -> Haldi (3s) -> Bale Sastra (0.9s + 3s) -> Muhurtham (0.9s + 3s)
      setActiveCeremonyId('24-dec');
      if (!(await smoothScrollToFrame(frame5Ref, 1000))) return;
      if (!(await wait(3000))) return;

      if (cancelled) return;
      setActiveCeremonyId('25-dec');
      if (!(await wait(3900))) return;

      if (cancelled) return;
      setActiveCeremonyId('27-dec');
      if (!(await wait(3900))) return;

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
    <div className="relative w-full h-[100svh] overflow-hidden flex items-center justify-center bg-surface-container-low desktop-stage-backdrop text-on-surface scrollbar-none">
      {/* Hidden pre-initialized 200x200 YouTube IFrame Player for iOS-safe background wedding music */}
      <div
        ref={ytMusicHostRef}
        aria-hidden="true"
        className="yt-hidden-audio-host"
      />

      {/* 18 slow-drifting ambient golden bokeh light motes floating outside the centered royal card on desktop */}
      <div
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        {DESKTOP_BOKEH_MOTES.map((mote) => {
          const style = {
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            '--bokeh-dur': mote.dur,
            '--bokeh-delay': mote.delay,
            '--bokeh-dx': mote.dx,
            '--bokeh-dy': mote.dy,
            '--bokeh-min': mote.min,
            '--bokeh-max': mote.max,
          } as CSSProperties;
          return <span key={mote.id} style={style} className="desktop-bokeh-mote" />;
        })}
      </div>

      {/* Centered Vertical Royal Card Viewport (exact 9:18 vertical aspect ratio on desktop & full-bleed on mobile) */}
      <div className="relative z-10 w-full max-w-[430px] h-[100svh] sm:h-[850px] sm:max-h-[92vh] mx-auto my-auto overflow-hidden sm:rounded-[28px] sm:border sm:border-[#D4AF37]/45 sm:shadow-[0_25px_80px_rgba(0,0,0,0.65)] bg-surface paper-texture-ivory">
        {/* Ambient 60fps rose petals & golden sparkles clipped cleanly inside the royal card on lower sections */}
        {phase === 'arrived' && scrolledPastEntrance && (
          <FallingPetalsCanvas
            active
            petalCount={14}
            sparkleCount={18}
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          />
        )}

        {/* Dedicated Internal Scroll Container (scroll-snap disabled during active auto-tour for 60fps smoothness) */}
        <div
          ref={scrollContainerRef}
          className={`w-full h-full overflow-x-hidden flex flex-col scrollbar-none card-scroll-viewport ${
            phase !== 'arrived' ? 'overflow-y-hidden' : 'overflow-y-auto'
          } ${
            tourActive
              ? 'tour-scrolling'
              : phase === 'arrived'
              ? 'scroll-snap-frames'
              : ''
          }`}
        >
          <PalaceDoorEntrance
            phase={phase}
            onStartFlyThrough={handleStartFlyThrough}
            onArrived={handleArrived}
            frameRef={frame1Ref}
          />

          {/* Dedicated full-card invitation frames cleanly unlocked after arrival */}
          {phase === 'arrived' && (
            <main className="w-full flex flex-col shrink-0">
              <WatercolorMonogramSection frameRef={frame2Ref} />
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
    </div>
  );
}
