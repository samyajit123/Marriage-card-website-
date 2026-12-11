import { Volume2, VolumeX } from 'lucide-react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { FallingPetalsCanvas } from './components/FallingPetalsCanvas';
import { HeroScratchSection } from './components/HeroScratchSection';
import { ItinerarySection } from './components/ItinerarySection';
import { MomentsSection } from './components/MomentsSection';
import {
  EntrancePhase,
  PalaceDoorEntrance,
} from './components/PalaceDoorEntrance';
import { RoyalPreloader } from './components/RoyalPreloader';
import { RsvpSection } from './components/RsvpSection';
import { TraditionalPatrikaSection } from './components/TraditionalPatrikaSection';
import { WatercolorMonogramSection } from './components/WatercolorMonogramSection';
import { type CeremonyId } from './data/weddingData';
import { useWeddingMusic } from './hooks/useWeddingMusic';
import { preloadInvitationAssets } from './utils/preloadAssets';
import {
  playDoorCreakSound,
  playPaperTurnSound,
  preloadDoorSound,
  unlockSoundEffects,
} from './utils/soundEffects';

const WEDDING_MUSIC_SRC =
  '/assets/aistudio/WhatsApp_Video_2026-12-09_at_11.38.22_PM_e816606b.mp4';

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
  const [isPreloading, setIsPreloading] = useState(true);
  const [preloadProgress, setPreloadProgress] = useState(8);
  const [phase, setPhase] = useState<EntrancePhase>('closed');
  const [activeCeremonyId, setActiveCeremonyId] = useState<CeremonyId>('haldi');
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

  const {
    audioRef: weddingAudioRef,
    isMuted,
    startMusic,
    toggleMute,
    handleEndedFallback,
  } = useWeddingMusic(WEDDING_MUSIC_SRC);

  // Preload wooden door audio, web fonts, and entrance textures before revealing the doors
  useEffect(() => {
    preloadDoorSound();

    const { promise, cancel } = preloadInvitationAssets({
      minDisplayMs: 1200,
      maxTimeoutMs: 2500,
      onProgress: (pct) => {
        setPreloadProgress((prev) => Math.max(prev, pct));
      },
    });

    void promise.then(() => {
      setIsPreloading(false);
    });

    return () => {
      cancel();
    };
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

  // Refs so the auto-resume engine always reads latest state without restarting the effect
  const patrikaPageRef = useRef(0);
  const activeCeremonyRef = useRef<CeremonyId>('haldi');
  const pauseTourForInteractionRef = useRef<(() => void) | null>(null);

  const handlePatrikaPageChange = useCallback((nextPage: number) => {
    patrikaPageRef.current = nextPage;
    setPatrikaPage(nextPage);
    pauseTourForInteractionRef.current?.();
  }, []);

  const handlePatrikaInteraction = useCallback(() => {
    pauseTourForInteractionRef.current?.();
  }, []);

  const handleCeremonySelect = useCallback((nextCeremony: CeremonyId) => {
    activeCeremonyRef.current = nextCeremony;
    setActiveCeremonyId(nextCeremony);
    pauseTourForInteractionRef.current?.();
  }, []);

  // Master Choreographed Auto-Scroll & Slideshow Timeline across all 10 dedicated frames,
  // with instant pause on user interaction and automatic 5-second inactivity resume from
  // whichever 100svh section the guest is currently viewing (staying stopped on the final card).
  useEffect(() => {
    if (phase !== 'arrived') return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const frameRefs = [
      frame1Ref, // 0: Royal Palace Archway Hero
      frame2Ref, // 1: Parents' Invitation
      frame3Ref, // 2: Wedding Patrika 3D Flipbook
      frame4ARef, // 3: Watercolor Couple Portrait
      frame4BRef, // 4: Muhurtham Plaque & Jackpot Countdown
      frame5Ref, // 5: Blue Muhurtham Arch
      frame6ARef, // 6: Moments Together Photo 1
      frame6BRef, // 7: Moments Together Photo 2
      frame6CRef, // 8: Moments Together Photo 3
      frame7Ref, // 9: Family Contact & Blessings Finale (stop here)
    ];

    const FINAL_FRAME_INDEX = frameRefs.length - 1;
    const INACTIVITY_RESUME_MS = 5000;

    let disposed = false;
    let runId = 0;
    let rafId = 0;
    let activeTimeoutId = 0;
    let inactivityTimerId = 0;
    let isAutoRunning = false;
    let isProgrammaticScroll = false;
    let resolvePendingWait: ((ok: boolean) => void) | null = null;
    let resolvePendingScroll: ((ok: boolean) => void) | null = null;

    const clearActiveMotion = () => {
      if (activeTimeoutId) {
        window.clearTimeout(activeTimeoutId);
        activeTimeoutId = 0;
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isProgrammaticScroll = false;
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
    };

    const clearInactivityTimer = () => {
      if (inactivityTimerId) {
        window.clearTimeout(inactivityTimerId);
        inactivityTimerId = 0;
      }
    };

    const setTourScrollingState = (active: boolean) => {
      isAutoRunning = active;
      setTourActive(active);
      if (active) {
        container.classList.add('tour-scrolling');
        container.classList.remove('scroll-snap-frames');
      } else {
        container.classList.remove('tour-scrolling');
        container.classList.add('scroll-snap-frames');
      }
    };

    const wait = (ms: number, expectedRunId: number): Promise<boolean> => {
      if (disposed || runId !== expectedRunId) return Promise.resolve(false);
      return new Promise((resolve) => {
        resolvePendingWait = resolve;
        activeTimeoutId = window.setTimeout(() => {
          activeTimeoutId = 0;
          resolvePendingWait = null;
          resolve(!disposed && runId === expectedRunId);
        }, ms);
      });
    };

    const smoothScrollToFrame = (
      ref: React.RefObject<HTMLElement | null>,
      expectedRunId: number,
      durationMs = 1000
    ): Promise<boolean> => {
      // Compute startScrollTop and targetOffsetTop ONCE before entering requestAnimationFrame (zero layout thrashing)
      const targetY = getExactContainerOffsetTop(ref.current, container);
      if (disposed || runId !== expectedRunId || targetY === null) {
        return Promise.resolve(!disposed && runId === expectedRunId);
      }

      const startY = container.scrollTop;
      const distance = targetY - startY;

      if (Math.abs(distance) <= 1) {
        return Promise.resolve(true);
      }

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      if (prefersReducedMotion) {
        isProgrammaticScroll = true;
        container.scrollTop = targetY;
        isProgrammaticScroll = false;
        return Promise.resolve(true);
      }

      return new Promise((resolve) => {
        resolvePendingScroll = resolve;
        isProgrammaticScroll = true;
        const startTime = performance.now();

        const step = (now: number) => {
          if (disposed || runId !== expectedRunId) {
            rafId = 0;
            isProgrammaticScroll = false;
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
            isProgrammaticScroll = false;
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

    const getHoldDurationForFrame = (
      index: number,
      isInitialHeroStart: boolean
    ): number => {
      switch (index) {
        case 0:
          return isInitialHeroStart ? 8000 : 4500;
        case 1:
          return 4500;
        case 2:
          return 3000;
        case 3:
          return 2500;
        case 4:
          return 3500;
        case 5:
          return 3800;
        case 6:
        case 7:
        case 8:
          return 2800;
        default:
          return 0;
      }
    };

    const CEREMONY_ORDER: CeremonyId[] = ['haldi', 'bale', 'muhurtham'];
    const CEREMONY_HOLD_MS = 3800;

    const runPatrikaSequence = async (
      expectedRunId: number,
      resetToCover: boolean
    ): Promise<boolean> => {
      if (resetToCover) {
        patrikaPageRef.current = 0;
        setPatrikaPage(0);
      }

      // Hold on the currently displayed Patrika page
      if (!(await wait(3000, expectedRunId))) return false;

      // Flip cleanly through any remaining pages (Page 1 -> Page 2 -> Page 3) with paper-turn SFX
      while (patrikaPageRef.current < 2) {
        if (disposed || runId !== expectedRunId) return false;
        const nextPage = patrikaPageRef.current + 1;
        playPaperTurnSound();
        patrikaPageRef.current = nextPage;
        setPatrikaPage(nextPage);
        if (!(await wait(3000, expectedRunId))) return false;
      }

      return true;
    };

    const runCeremonySequence = async (
      expectedRunId: number,
      resetToFirst: boolean
    ): Promise<boolean> => {
      if (resetToFirst) {
        activeCeremonyRef.current = 'haldi';
        setActiveCeremonyId('haldi');
      }

      const startPos = Math.max(
        0,
        CEREMONY_ORDER.indexOf(activeCeremonyRef.current)
      );

      // Hold on the current ceremony arch for 3.8s
      if (!(await wait(CEREMONY_HOLD_MS, expectedRunId))) return false;

      // Smoothly cross-dissolve (0.9s) through remaining ceremonies (Haldi -> Bale Sastra -> Muhurtham)
      for (let i = startPos + 1; i < CEREMONY_ORDER.length; i++) {
        if (disposed || runId !== expectedRunId) return false;
        const nextId = CEREMONY_ORDER[i];
        activeCeremonyRef.current = nextId;
        setActiveCeremonyId(nextId);
        if (!(await wait(CEREMONY_HOLD_MS, expectedRunId))) return false;
      }

      return true;
    };

    const runGuidedTourFrom = async (
      startIndex: number,
      isInitialStart: boolean
    ) => {
      if (disposed) return;

      // Never restart the tour if the guest is already on the final Family Contact & Blessings screen
      if (startIndex >= FINAL_FRAME_INDEX) {
        setTourScrollingState(false);
        return;
      }

      const myRunId = ++runId;
      clearActiveMotion();
      clearInactivityTimer();
      setTourScrollingState(true);

      if (isInitialStart) {
        patrikaPageRef.current = 0;
        setPatrikaPage(0);
        activeCeremonyRef.current = 'haldi';
        setActiveCeremonyId('haldi');
      }

      // 1. Hold on the current section for its normal pause (or complete Patrika / Ceremony slides)
      if (startIndex === 2) {
        if (!(await runPatrikaSequence(myRunId, isInitialStart))) return;
      } else if (startIndex === 5) {
        if (!(await runCeremonySequence(myRunId, isInitialStart))) return;
      } else {
        const holdMs = getHoldDurationForFrame(startIndex, isInitialStart);
        if (holdMs > 0 && !(await wait(holdMs, myRunId))) return;
      }

      // 2. Smoothly scroll forward from currentIndex + 1 through the rest of the invitation
      for (let idx = startIndex + 1; idx <= FINAL_FRAME_INDEX; idx++) {
        if (disposed || runId !== myRunId) return;

        // Prepare Section 5 cleanly on Haldi just before scrolling into view
        if (idx === 5) {
          activeCeremonyRef.current = 'haldi';
          setActiveCeremonyId('haldi');
        }

        const scrollDuration = idx === 1 ? 1100 : 1000;
        if (!(await smoothScrollToFrame(frameRefs[idx], myRunId, scrollDuration))) {
          return;
        }

        // Stop cleanly at the final Family Contact & Blessings frame
        if (idx === FINAL_FRAME_INDEX) {
          break;
        }

        if (idx === 2) {
          if (!(await runPatrikaSequence(myRunId, true))) return;
        } else if (idx === 5) {
          if (!(await runCeremonySequence(myRunId, false))) return;
        } else {
          const holdMs = getHoldDurationForFrame(idx, false);
          if (holdMs > 0 && !(await wait(holdMs, myRunId))) return;
        }
      }

      if (!disposed && runId === myRunId) {
        setTourScrollingState(false);
      }
    };

    const scheduleInactivityResume = () => {
      if (disposed) return;
      clearInactivityTimer();

      inactivityTimerId = window.setTimeout(() => {
        inactivityTimerId = 0;
        if (disposed || isAutoRunning) return;

        const frameHeight = container.clientHeight || window.innerHeight || 1;
        const currentIndex = Math.max(
          0,
          Math.min(FINAL_FRAME_INDEX, Math.round(container.scrollTop / frameHeight))
        );

        // If already on the final Family Contact & Blessings section, stay stopped
        if (currentIndex >= FINAL_FRAME_INDEX) {
          setTourScrollingState(false);
          return;
        }

        void runGuidedTourFrom(currentIndex, false);
      }, INACTIVITY_RESUME_MS);
    };

    const pauseAndScheduleResume = () => {
      if (disposed) return;
      if (isAutoRunning) {
        runId++;
        clearActiveMotion();
        setTourScrollingState(false);
      }
      scheduleInactivityResume();
    };

    pauseTourForInteractionRef.current = pauseAndScheduleResume;

    const onManualScroll = () => {
      if (disposed || isProgrammaticScroll || isAutoRunning) return;
      scheduleInactivityResume();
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
        pauseAndScheduleResume();
      }
    };

    window.addEventListener('wheel', pauseAndScheduleResume, { passive: true });
    window.addEventListener('touchstart', pauseAndScheduleResume, { passive: true });
    window.addEventListener('touchmove', pauseAndScheduleResume, { passive: true });
    window.addEventListener('pointerdown', pauseAndScheduleResume, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    container.addEventListener('scroll', onManualScroll, { passive: true });

    // Launch initial guided tour from Section 1
    void runGuidedTourFrom(0, true);

    return () => {
      disposed = true;
      runId++;
      pauseTourForInteractionRef.current = null;
      clearActiveMotion();
      clearInactivityTimer();
      window.removeEventListener('wheel', pauseAndScheduleResume);
      window.removeEventListener('touchstart', pauseAndScheduleResume);
      window.removeEventListener('touchmove', pauseAndScheduleResume);
      window.removeEventListener('pointerdown', pauseAndScheduleResume);
      window.removeEventListener('keydown', onKeyDown);
      container.removeEventListener('scroll', onManualScroll);
    };
  }, [phase]);

  const handleStartFlyThrough = useCallback(() => {
    setPhase('flying');
    unlockSoundEffects();
    playDoorCreakSound();
    startMusic();
  }, [startMusic]);

  const handleArrived = useCallback(() => {
    setPhase('arrived');
  }, []);

  return (
    <div className="relative w-full h-[100svh] overflow-hidden flex items-center justify-center bg-surface-container-low desktop-stage-backdrop text-on-surface scrollbar-none">
      {/* Full-viewport Royal Parchment Preloader Curtain (fixed z-[9999]) strictly above every layer */}
      <RoyalPreloader visible={isPreloading} progress={preloadProgress} />

      {/* Persistent HTML5 audio track ("Seetha Kalyana Vaibhogame") looping directly from uploaded MP4 without video */}
      <audio
        ref={weddingAudioRef}
        src={WEDDING_MUSIC_SRC}
        preload="auto"
        loop
        playsInline
        onEnded={handleEndedFallback}
        aria-hidden="true"
        className="hidden"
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
        {/* Subtle circular antique-gold Mute/Unmute toggle once the Peacock Doors are open */}
        {phase === 'arrived' && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              toggleMute();
            }}
            aria-label={isMuted ? 'Unmute wedding music' : 'Mute wedding music'}
            aria-pressed={isMuted}
            className="absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-3 z-40 w-8 h-8 rounded-full bg-[#F5EBD6]/80 border border-[#C6923A]/60 text-[#5C3419] flex items-center justify-center backdrop-blur-xs shadow-sm transition-transform active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A]"
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5" strokeWidth={2} />
            ) : (
              <Volume2 className="w-3.5 h-3.5" strokeWidth={2} />
            )}
          </button>
        )}

        {/* Ambient 60fps rose petals & golden sparkles clipped cleanly inside the royal card on lower sections */}
        {phase === 'arrived' && scrolledPastEntrance && (
          <FallingPetalsCanvas
            active
            petalCount={14}
            sparkleCount={18}
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          />
        )}

        {/* Dedicated Internal Scroll Container (mounted visible at z-0 underneath z-50 preloader so mobile browsers rasterize layers immediately) */}
        <div
          ref={scrollContainerRef}
          className={`relative z-0 w-full h-full overflow-x-hidden flex flex-col scrollbar-none card-scroll-viewport ${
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
                onPageChange={handlePatrikaPageChange}
                onUserInteraction={handlePatrikaInteraction}
                frameRef={frame3Ref}
              />
              <HeroScratchSection
                portraitFrameRef={frame4ARef}
                countdownFrameRef={frame4BRef}
              />
              <ItinerarySection
                activeCeremonyId={activeCeremonyId}
                onSelectCeremony={handleCeremonySelect}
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
