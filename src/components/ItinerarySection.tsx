import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import {
  CeremonyId,
  ITINERARY_DAYS,
  WEDDING_IMAGES,
} from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { extractHollowArchPng, extractWhiteBgPng } from '../utils/hollowArchPng';
import { FallingPetalsCanvas } from './FallingPetalsCanvas';

interface ItinerarySectionProps {
  activeCeremonyId: CeremonyId;
  onSelectCeremony: (id: CeremonyId) => void;
  onOpenAttire?: (id: CeremonyId) => void;
  tourControlled?: boolean;
  frameRef?: React.Ref<HTMLElement>;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Floating yellow marigold petals for Haldi ceremony arch
const HALDI_MARIGOLD_PETALS = [
  { id: 1, left: '16%', size: 11, dur: '8.5s', delay: '-1.2s', dx: '22px' },
  { id: 2, left: '31%', size: 9, dur: '9.6s', delay: '-4.4s', dx: '-18px' },
  { id: 3, left: '48%', size: 12, dur: '7.9s', delay: '-2.8s', dx: '26px' },
  { id: 4, left: '64%', size: 10, dur: '9.1s', delay: '-6.1s', dx: '-24px' },
  { id: 5, left: '78%', size: 9.5, dur: '8.8s', delay: '-3.5s', dx: '18px' },
  { id: 6, left: '24%', size: 8.5, dur: '10.2s', delay: '-7.3s', dx: '20px' },
  { id: 7, left: '56%', size: 10.5, dur: '8.3s', delay: '-5.0s', dx: '-20px' },
  { id: 8, left: '72%', size: 8.5, dur: '9.4s', delay: '-0.9s', dx: '-16px' },
] as const;

// Soft emerald-gold sparkles gently twinkling around the Bale Sastra crest
const BALE_CREST_SPARKLES = [
  { id: 1, left: '-4%', top: '18%', size: 7, dur: '2.8s', delay: '-0.4s' },
  { id: 2, left: '8%', top: '-4%', size: 5.5, dur: '3.4s', delay: '-1.6s' },
  { id: 3, left: '48%', top: '-10%', size: 6.5, dur: '3.0s', delay: '-2.1s' },
  { id: 4, left: '88%', top: '-2%', size: 5.5, dur: '3.6s', delay: '-0.9s' },
  { id: 5, left: '102%', top: '28%', size: 7, dur: '2.9s', delay: '-2.5s' },
  { id: 6, left: '96%', top: '82%', size: 6, dur: '3.3s', delay: '-1.2s' },
  { id: 7, left: '4%', top: '84%', size: 6, dur: '3.1s', delay: '-1.9s' },
  { id: 8, left: '52%', top: '106%', size: 5.5, dur: '3.5s', delay: '-0.6s' },
] as const;

// Twinkling stars in the royal-blue Muhurtham night sky
const MUHURTHAM_NIGHT_STARS = [
  { id: 1, left: '14%', top: '12%', size: 3.5, dur: '2.8s', delay: '-0.5s' },
  { id: 2, left: '26%', top: '8%', size: 4.5, dur: '3.6s', delay: '-1.8s' },
  { id: 3, left: '41%', top: '14%', size: 3, dur: '3.1s', delay: '-2.4s' },
  { id: 4, left: '58%', top: '9%', size: 4.5, dur: '3.9s', delay: '-0.9s' },
  { id: 5, left: '74%', top: '13%', size: 3.5, dur: '2.9s', delay: '-2.1s' },
  { id: 6, left: '85%', top: '18%', size: 4, dur: '3.4s', delay: '-1.3s' },
  { id: 7, left: '20%', top: '26%', size: 3, dur: '3.7s', delay: '-2.9s' },
  { id: 8, left: '34%', top: '21%', size: 4, dur: '2.7s', delay: '-0.3s' },
  { id: 9, left: '66%', top: '22%', size: 3.5, dur: '3.5s', delay: '-1.6s' },
  { id: 10, left: '81%', top: '31%', size: 3, dur: '3.2s', delay: '-2.6s' },
  { id: 11, left: '18%', top: '39%', size: 3.5, dur: '4.0s', delay: '-1.1s' },
  { id: 12, left: '84%', top: '44%', size: 3, dur: '3.3s', delay: '-0.7s' },
] as const;

interface CeremonyCutouts {
  haldiArch: string;
  haldiToran: string;
  baleArch: string;
  baleFoliage: string;
  muhurthamArch: string;
  muhurthamFoliage: string;
  muhurthamLanterns: string;
}

function OrnateGoldDivider({ tone }: { tone: 'haldi' | 'bale' | 'muhurtham' }) {
  const strokeColor =
    tone === 'muhurtham'
      ? '#EED07D'
      : tone === 'bale'
      ? '#C59A36'
      : '#C88D22';

  return (
    <svg
      viewBox="0 0 240 20"
      className="w-44 sm:w-52 h-5 shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`royal-div-${tone}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0" />
          <stop offset="22%" stopColor={strokeColor} stopOpacity="0.88" />
          <stop offset="50%" stopColor={strokeColor} stopOpacity="1" />
          <stop offset="78%" stopColor={strokeColor} stopOpacity="0.88" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <line
        x1="4"
        y1="10"
        x2="96"
        y2="10"
        stroke={`url(#royal-div-${tone})`}
        strokeWidth="1.1"
      />
      <line
        x1="144"
        y1="10"
        x2="236"
        y2="10"
        stroke={`url(#royal-div-${tone})`}
        strokeWidth="1.1"
      />
      {/* Central ornate filigree flourish matching the video divider */}
      <path
        d="M120 3 C124 7 128 7 132 10 C128 13 124 13 120 17 C116 13 112 13 108 10 C112 7 116 7 120 3 Z"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.2"
      />
      <path
        d="M99 10 C103 6 106 6 108 10 C106 14 103 14 99 10 Z"
        fill={strokeColor}
        opacity="0.85"
      />
      <path
        d="M141 10 C137 6 134 6 132 10 C134 14 137 14 141 10 Z"
        fill={strokeColor}
        opacity="0.85"
      />
      <circle cx="120" cy="10" r="2.1" fill={strokeColor} />
    </svg>
  );
}

function RoyalScallopedPlaque({
  title,
  variant,
  prefersReducedMotion,
}: {
  title: string;
  variant: 'haldi' | 'bale' | 'muhurtham';
  prefersReducedMotion: boolean | null;
}) {
  const fillStart =
    variant === 'bale'
      ? '#1B614B'
      : variant === 'muhurtham'
      ? '#D7AD46'
      : '#F6CB3E';
  const fillMid =
    variant === 'bale'
      ? '#154D3B'
      : variant === 'muhurtham'
      ? '#BD8E2B'
      : '#EAB526';
  const fillEnd =
    variant === 'bale'
      ? '#0D382B'
      : variant === 'muhurtham'
      ? '#9A6F1C'
      : '#D89B16';

  const scrollColor =
    variant === 'bale'
      ? '#154D3B'
      : variant === 'muhurtham'
      ? '#DFB858'
      : '#E5A81A';
  const rimStroke =
    variant === 'bale'
      ? '#E5C673'
      : variant === 'muhurtham'
      ? '#FFF1C2'
      : '#FFF6D4';

  const wipeInitial = prefersReducedMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        clipPath: 'inset(0 100% 0 0)',
      };

  const wipeAnimate = {
    opacity: 1,
    clipPath: 'inset(0 0% 0 0)',
  };

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.88 }
      }
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: prefersReducedMotion ? 0.25 : 0.65,
        delay: prefersReducedMotion ? 0 : 0.14,
        ease: LUXURY_EASE,
      }}
      className="relative inline-flex items-center justify-center w-[246px] sm:w-[274px] h-[94px] sm:h-[104px] select-none gpu-layer"
    >
      <svg
        viewBox="0 0 280 112"
        className="absolute inset-0 w-full h-full drop-shadow-[0_6px_18px_rgba(0,0,0,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`royal-plaque-${variant}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={fillStart} />
            <stop offset="52%" stopColor={fillMid} />
            <stop offset="100%" stopColor={fillEnd} />
          </linearGradient>
        </defs>

        {/* Top baroque scrollwork crown flourish matching video plaques */}
        <path
          d="M140 8 C134 15 122 18 110 15 C101 13 96 19 102 22 C110 25 124 22 140 22 C156 22 170 25 178 22 C184 19 179 13 170 15 C158 18 146 15 140 8 Z"
          fill="none"
          stroke={scrollColor}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="140" cy="8" r="2.4" fill={scrollColor} />
        <circle cx="96" cy="18" r="1.8" fill={scrollColor} />
        <circle cx="184" cy="18" r="1.8" fill={scrollColor} />

        {/* Bottom mirrored baroque scrollwork flourish */}
        <path
          d="M140 104 C134 97 122 94 110 97 C101 99 96 93 102 90 C110 87 124 90 140 90 C156 90 170 87 178 90 C184 93 179 99 170 97 C158 94 146 97 140 104 Z"
          fill="none"
          stroke={scrollColor}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle cx="140" cy="104" r="2.4" fill={scrollColor} />
        <circle cx="96" cy="94" r="1.8" fill={scrollColor} />
        <circle cx="184" cy="94" r="1.8" fill={scrollColor} />

        {/* Scalloped ogee cartouche main plate */}
        <path
          d="M46 26 L234 26 C239 36 247 41 258 43 L258 69 C247 71 239 76 234 86 L46 86 C41 76 33 71 22 69 L22 43 C33 41 41 36 46 26 Z"
          fill={`url(#royal-plaque-${variant})`}
          stroke={rimStroke}
          strokeWidth="1.7"
        />

        {/* Crisp inner filigree frame */}
        <path
          d="M50 31 L230 31 C234 39 242 44 252 46 L252 66 C242 68 234 73 230 81 L50 81 C46 73 38 68 28 66 L28 46 C38 44 46 39 50 31 Z"
          fill="none"
          stroke={rimStroke}
          strokeWidth="1"
          strokeOpacity="0.88"
        />

        {/* Side diamond accents */}
        <path d="M14 56 L20 51 L26 56 L20 61 Z" fill={rimStroke} opacity="0.92" />
        <path d="M254 56 L260 51 L266 56 L260 61 Z" fill={rimStroke} opacity="0.92" />
      </svg>

      {/* Crisp white cursive script sweeping in left-to-right with blur-to-sharp dissolve */}
      <motion.span
        initial={wipeInitial}
        animate={wipeAnimate}
        transition={{
          duration: prefersReducedMotion ? 0.2 : 0.68,
          delay: prefersReducedMotion ? 0 : 0.28,
          ease: LUXURY_EASE,
        }}
        className="relative z-10 font-script text-[36px] sm:text-[40px] leading-none text-[#FFFFFF] drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)] pt-1 px-4"
      >
        {title}
      </motion.span>

      {/* Soft emerald-gold sparkles twinkling around the Bale Sastra crest */}
      {variant === 'bale' && !prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          {BALE_CREST_SPARKLES.map((sp) => {
            const style = {
              left: sp.left,
              top: sp.top,
              width: `${sp.size}px`,
              height: `${sp.size}px`,
              '--sp-dur': sp.dur,
              '--sp-delay': sp.delay,
            } as CSSProperties;
            return <span key={sp.id} style={style} className="bale-emerald-sparkle" />;
          })}
        </div>
      )}
    </motion.div>
  );
}

function GlidingBirdSilhouette({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 34 14" className={className} aria-hidden="true">
      <path
        d="M2 10 C8 3 13 3 17 8 C21 3 26 3 32 10 C27 7 22 7 17 10 C12 7 7 7 2 10 Z"
        fill="#1D4459"
        opacity="0.72"
      />
    </svg>
  );
}

export function ItinerarySection({
  activeCeremonyId,
  onSelectCeremony,
  tourControlled = false,
  frameRef,
}: ItinerarySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { ref: mergedFrameRef, isVisible } = useInViewVisible<HTMLElement>(
    frameRef,
    0.2,
    false
  );
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const [swipeResetCount, setSwipeResetCount] = useState(0);

  const [cutouts, setCutouts] = useState<CeremonyCutouts>({
    haldiArch: WEDDING_IMAGES.haldiArch,
    haldiToran: WEDDING_IMAGES.haldiToran,
    baleArch: WEDDING_IMAGES.baleArch,
    baleFoliage: WEDDING_IMAGES.baleFoliage,
    muhurthamArch: WEDDING_IMAGES.muhurthamArch,
    muhurthamFoliage: WEDDING_IMAGES.muhurthamFoliage,
    muhurthamLanterns: WEDDING_IMAGES.muhurthamLanterns,
  });

  // Pre-extract true alpha=0 hollow arches and transparent midground/foreground botanicals on mount
  useEffect(() => {
    let mounted = true;

    Promise.all([
      extractHollowArchPng(WEDDING_IMAGES.haldiArch, {
        seedXRatio: 0.5,
        seedYRatio: 0.48,
        tolerance: 38,
      }),
      extractWhiteBgPng(WEDDING_IMAGES.haldiToran, 34, false),
      extractHollowArchPng(WEDDING_IMAGES.baleArch, {
        seedXRatio: 0.5,
        seedYRatio: 0.52,
        tolerance: 38,
      }),
      extractWhiteBgPng(WEDDING_IMAGES.baleFoliage, 36, true),
      extractHollowArchPng(WEDDING_IMAGES.muhurthamArch, {
        seedXRatio: 0.5,
        seedYRatio: 0.52,
        tolerance: 38,
      }),
      extractWhiteBgPng(WEDDING_IMAGES.muhurthamFoliage, 36, true),
      extractWhiteBgPng(WEDDING_IMAGES.muhurthamLanterns, 36, false),
    ]).then(
      ([
        haldiArch,
        haldiToran,
        baleArch,
        baleFoliage,
        muhurthamArch,
        muhurthamFoliage,
        muhurthamLanterns,
      ]) => {
        if (!mounted) return;
        setCutouts({
          haldiArch,
          haldiToran,
          baleArch,
          baleFoliage,
          muhurthamArch,
          muhurthamFoliage,
          muhurthamLanterns,
        });
      }
    );

    return () => {
      mounted = false;
    };
  }, []);

  const activeIndex = Math.max(
    0,
    ITINERARY_DAYS.findIndex((day) => day.id === activeCeremonyId)
  );
  const activeDay = ITINERARY_DAYS[activeIndex] ?? ITINERARY_DAYS[0];
  const ceremonyKey = activeDay.emblem;

  // Automatic continuous loop ONLY when visible in viewport and not stepped by the master guided tour.
  useEffect(() => {
    if (tourControlled || !isVisible) return;

    const timer = window.setTimeout(() => {
      const nextIndex = (activeIndex + 1) % ITINERARY_DAYS.length;
      onSelectCeremony(ITINERARY_DAYS[nextIndex].id);
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [activeIndex, swipeResetCount, onSelectCeremony, tourControlled, isVisible]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    const dx = touchStartXRef.current - endX;
    const dy = Math.abs(touchStartYRef.current - endY);

    if (Math.abs(dx) > 40 && Math.abs(dx) > dy * 1.15) {
      const nextIndex =
        dx > 0
          ? (activeIndex + 1) % ITINERARY_DAYS.length
          : (activeIndex - 1 + ITINERARY_DAYS.length) % ITINERARY_DAYS.length;
      onSelectCeremony(ITINERARY_DAYS[nextIndex].id);
      setSwipeResetCount((c) => c + 1);
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // GPU-composited horizontal wipe tuned to settle cleanly within the 6s slide cycle
  const wipeInitial = prefersReducedMotion
    ? { opacity: 0 }
    : {
        opacity: 0,
        clipPath: 'inset(0 100% 0 0)',
      };

  const wipeAnimate = {
    opacity: 1,
    clipPath: 'inset(0 0% 0 0)',
  };

  const stageBgClass =
    ceremonyKey === 'haldi'
      ? 'ceremony-bg-haldi'
      : ceremonyKey === 'bale'
      ? 'ceremony-bg-bale'
      : 'ceremony-bg-muhurtham';

  return (
    <section
      ref={mergedFrameRef}
      id="itinerary"
      aria-label="Wedding ceremony scenes"
      aria-roledescription="carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 pb-[env(safe-area-inset-bottom)] p-0 my-0 overflow-hidden select-none snap-start ${
        !isVisible ? 'section-anim-paused' : ''
      }`}
    >
      {/* FULL-BLEED 4-LAYER THEATRICAL CEREMONY STAGE */}
      <div
        id={`panel-${activeDay.id}`}
        className="relative w-full h-full focus:outline-none"
      >
        <AnimatePresence initial={false}>
          <motion.article
            key={activeDay.id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.025 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.25 : 0.9,
              ease: LUXURY_EASE,
            }}
            className={`absolute inset-0 w-full h-full overflow-hidden ${stageBgClass}`}
          >
            {/* ================================================================
                LAYER 1 (BACKGROUND — FULL-BLEED DAMASK / SKY / SHIMMER / MIST)
            ================================================================ */}
            {ceremonyKey === 'haldi' && (
              <div
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                aria-hidden="true"
              >
                {/* Gentle sunlit golden dust shimmer — active ONLY when section is visible */}
                <FallingPetalsCanvas
                  active={isVisible}
                  petalCount={0}
                  sparkleCount={24}
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
                />

                {/* Floating yellow marigold petals drifting softly through the Haldi arch */}
                {!prefersReducedMotion &&
                  HALDI_MARIGOLD_PETALS.map((petal) => {
                    const style = {
                      left: petal.left,
                      top: '0%',
                      width: `${petal.size}px`,
                      height: `${Math.round(petal.size * 0.65)}px`,
                      '--mp-dur': petal.dur,
                      '--mp-delay': petal.delay,
                      '--mp-dx': petal.dx,
                    } as CSSProperties;
                    return (
                      <span
                        key={petal.id}
                        style={style}
                        className="haldi-marigold-petal"
                      />
                    );
                  })}
              </div>
            )}

            {ceremonyKey === 'bale' && (
              <div
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                aria-hidden="true"
              >
                {/* Real slow-drifting translucent white clouds floating across the blue sky */}
                <div className="absolute top-[16%] -left-[18%] w-[92%] h-[22%] morning-cloud-puff animate-cloud-drift-slow opacity-90" />
                <div className="absolute top-[30%] -right-[16%] w-[86%] h-[19%] morning-cloud-puff animate-cloud-drift-alt opacity-85" />
                <div className="absolute top-[48%] -left-[10%] w-[78%] h-[16%] morning-cloud-puff animate-cloud-drift-slow opacity-60" />

                {/* 3 delicate bird silhouettes gliding continuously past the arch opening */}
                <GlidingBirdSilhouette className="absolute top-[25%] left-[10%] w-7 h-3 animate-bird-glide-1" />
                <GlidingBirdSilhouette className="absolute top-[31%] left-[18%] w-5 h-2.5 animate-bird-glide-2" />
                <GlidingBirdSilhouette className="absolute top-[21%] left-[6%] w-4 h-2 animate-bird-glide-3" />
              </div>
            )}

            {ceremonyKey === 'muhurtham' && (
              <div
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                aria-hidden="true"
              >
                {/* Twinkling stars across the deep royal-blue night sky */}
                {!prefersReducedMotion &&
                  MUHURTHAM_NIGHT_STARS.map((star) => {
                    const style = {
                      left: star.left,
                      top: star.top,
                      width: `${star.size}px`,
                      height: `${star.size}px`,
                      '--star-dur': star.dur,
                      '--star-delay': star.delay,
                    } as CSSProperties;
                    return (
                      <span
                        key={star.id}
                        style={style}
                        className="muhurtham-star"
                      />
                    );
                  })}

                {/* Subtle drifting ethereal midnight mist */}
                <div className="absolute top-[34%] -left-[18%] w-[136%] h-[34%] midnight-mist-band animate-mist-drift" />
                <div className="absolute bottom-[18%] -left-[12%] w-[124%] h-[28%] midnight-mist-band animate-mist-drift opacity-80" />

                {/* Glowing golden firefly bokeh sparkles — active ONLY when section is visible */}
                <FallingPetalsCanvas
                  active={isVisible}
                  petalCount={0}
                  sparkleCount={36}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                />
              </div>
            )}

            {/* CENTERED ARCHITECTURAL ARCH STAGE (100% edge-to-edge full-screen inside card) */}
            <div className="relative w-full h-full mx-auto overflow-hidden">
              {/* ================================================================
                  LAYER 2 (MIDGROUND ORNAMENTS — DROPPING GARLANDS & LANTERNS)
              ================================================================ */}
              {ceremonyKey === 'haldi' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: -48, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.25 : 0.85,
                    delay: prefersReducedMotion ? 0 : 0.1,
                    ease: LUXURY_EASE,
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[11%] left-1/2 -translate-x-1/2 w-[78%] z-10 overflow-visible"
                >
                  <img
                    src={cutouts.haldiToran}
                    alt=""
                    className="w-full h-auto object-contain animate-toran-pendulum select-none drop-shadow-[0_4px_10px_rgba(140,78,12,0.18)]"
                  />
                </motion.div>
              )}

              {ceremonyKey === 'muhurtham' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: -42, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.25 : 0.85,
                    delay: prefersReducedMotion ? 0 : 0.1,
                    ease: LUXURY_EASE,
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[10.5%] left-1/2 -translate-x-1/2 w-[82%] z-10 overflow-visible"
                >
                  <div className="relative w-full animate-lantern-sway">
                    {/* 5 warm flickering candlelight glow halos behind each hanging lantern */}
                    <span className="absolute top-[41%] left-[12%] w-16 h-16 rounded-full lantern-glow-halo animate-candle-flicker" />
                    <span className="absolute top-[52%] left-[29%] w-[70px] h-[70px] rounded-full lantern-glow-halo animate-candle-flicker-alt" />
                    <span className="absolute top-[59%] left-[43%] w-20 h-20 rounded-full lantern-glow-halo animate-candle-flicker" />
                    <span className="absolute top-[52%] right-[29%] w-[70px] h-[70px] rounded-full lantern-glow-halo animate-candle-flicker-alt" />
                    <span className="absolute top-[41%] right-[12%] w-16 h-16 rounded-full lantern-glow-halo animate-candle-flicker" />

                    <img
                      src={cutouts.muhurthamLanterns}
                      alt=""
                      className="relative z-10 w-full h-auto object-contain select-none"
                    />
                  </div>
                </motion.div>
              )}

              {/* ================================================================
                  LAYER 3 (FOREGROUND CARVED ARCH + INDEPENDENTLY SWAYING FOLIAGE)
              ================================================================ */}
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { scale: 1.035, opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.25 : 0.85,
                  ease: LUXURY_EASE,
                }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <img
                  src={
                    ceremonyKey === 'haldi'
                      ? cutouts.haldiArch
                      : ceremonyKey === 'bale'
                      ? cutouts.baleArch
                      : cutouts.muhurthamArch
                  }
                  alt=""
                  className={`w-full h-full object-fill select-none ${
                    ceremonyKey === 'haldi' ? 'scale-[1.06]' : 'scale-[1.01]'
                  }`}
                />
              </motion.div>

              {/* Independently rising & breeze-swaying tropical banana leaves + blossoms */}
              {ceremonyKey === 'bale' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: 40, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.25 : 0.85,
                    delay: prefersReducedMotion ? 0 : 0.12,
                    ease: LUXURY_EASE,
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-[-2%] z-[25] flex justify-center overflow-visible"
                >
                  <img
                    src={cutouts.baleFoliage}
                    alt=""
                    className="w-[106%] max-w-none h-auto object-contain animate-foliage-sway select-none"
                  />
                </motion.div>
              )}

              {ceremonyKey === 'muhurtham' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: 40, opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.25 : 0.85,
                    delay: prefersReducedMotion ? 0 : 0.12,
                    ease: LUXURY_EASE,
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-[-2%] z-[25] flex justify-center overflow-visible"
                >
                  <img
                    src={cutouts.muhurthamFoliage}
                    alt=""
                    className="w-[106%] max-w-none h-auto object-contain animate-foliage-sway select-none"
                  />
                </motion.div>
              )}

              {/* ================================================================
                  LAYER 4 (TITLE PLAQUE + HORIZONTAL WIPE & BLUR-TO-SHARP TYPOGRAPHY)
              ================================================================ */}
              <div
                className={`relative z-30 w-full h-full flex flex-col items-center justify-center text-center pt-[26%] pb-[19%] ${
                  ceremonyKey === 'haldi'
                    ? 'px-[16%] sm:px-[15%]'
                    : 'px-[13%] sm:px-[14%]'
                }`}
              >
                <div className="w-full max-w-[320px] flex flex-col items-center gap-3 sm:gap-3.5">
                  {/* Ornate Scalloped Cartouche Plaque with White Cursive Script */}
                  <RoyalScallopedPlaque
                    title={activeDay.plaqueTitle}
                    variant={ceremonyKey}
                    prefersReducedMotion={prefersReducedMotion}
                  />

                  {/* Date Line — Horizontal Wipe + Blur-to-Sharp Dissolve */}
                  <motion.p
                    initial={wipeInitial}
                    animate={wipeAnimate}
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 0.65,
                      delay: prefersReducedMotion ? 0 : 0.34,
                      ease: LUXURY_EASE,
                    }}
                    className={`font-headline leading-[22px] font-semibold uppercase tabular-nums ${
                      ceremonyKey === 'muhurtham'
                        ? 'text-[14px] sm:text-[15.5px] tracking-[0.16em] whitespace-pre text-[#FAF6EE]'
                        : ceremonyKey === 'bale'
                        ? 'text-[14px] sm:text-[15.5px] tracking-[0.16em] whitespace-pre text-[#0E3542]'
                        : 'text-[11.5px] sm:text-[13.5px] tracking-[0.09em] sm:tracking-[0.12em] whitespace-nowrap text-[#7A2218]'
                    }`}
                  >
                    {ceremonyKey === 'haldi'
                      ? 'THURSDAY | 24TH | DECEMBER'
                      : activeDay.dateLine}
                  </motion.p>

                  {/* Ornate Gold Filigree Divider */}
                  <motion.div
                    initial={wipeInitial}
                    animate={wipeAnimate}
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 0.58,
                      delay: prefersReducedMotion ? 0 : 0.44,
                      ease: LUXURY_EASE,
                    }}
                  >
                    <OrnateGoldDivider tone={ceremonyKey} />
                  </motion.div>

                  {/* Ceremony Subtitle / Muhurtham Time */}
                  <motion.p
                    initial={wipeInitial}
                    animate={wipeAnimate}
                    transition={{
                      duration: prefersReducedMotion ? 0.2 : 0.65,
                      delay: prefersReducedMotion ? 0 : 0.52,
                      ease: LUXURY_EASE,
                    }}
                    className={
                      ceremonyKey === 'muhurtham'
                        ? 'font-headline text-[19px] sm:text-[22px] leading-[26px] tracking-[0.07em] font-semibold text-[#F4D682] tabular-nums'
                        : ceremonyKey === 'bale'
                        ? 'font-headline italic text-[20px] sm:text-[23px] leading-[27px] font-semibold text-[#0F3B34] text-balance'
                        : 'font-headline italic text-[18.5px] sm:text-[21px] leading-[25px] font-semibold text-[#7A2218] text-balance max-w-[225px] sm:max-w-[260px]'
                    }
                  >
                    {activeDay.subtitle}
                  </motion.p>

                  {/* Venue Block */}
                  {(activeDay.venueKicker || activeDay.venue) && (
                    <motion.div
                      initial={wipeInitial}
                      animate={wipeAnimate}
                      transition={{
                        duration: prefersReducedMotion ? 0.2 : 0.65,
                        delay: prefersReducedMotion ? 0 : 0.62,
                        ease: LUXURY_EASE,
                      }}
                      className="flex flex-col items-center gap-1 pt-0.5"
                    >
                      {activeDay.venueKicker && (
                        <span className="font-headline text-[13px] leading-[18px] tracking-[0.22em] font-semibold uppercase text-[#EED07D]">
                          {activeDay.venueKicker}
                        </span>
                      )}
                      {activeDay.venue && (
                        <p
                          className={`font-headline font-semibold text-balance ${
                            ceremonyKey === 'muhurtham'
                              ? 'text-[15.5px] sm:text-[17px] leading-[23px] text-[#FAF6EE] max-w-[270px]'
                              : ceremonyKey === 'bale'
                              ? 'text-[15.5px] sm:text-[17px] leading-[23px] text-[#0E3542] max-w-[260px]'
                              : 'text-[13.5px] sm:text-[15px] leading-[20px] text-[#7A2218] max-w-[215px] sm:max-w-[245px]'
                          }`}
                        >
                          {activeDay.venue}
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
