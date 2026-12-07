import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { COUPLE_DETAILS, WEDDING_IMAGES } from '../data/weddingData';
import { extractHollowArchPng } from '../utils/hollowArchPng';
import { SacredEmbersCanvas } from './SacredEmbersCanvas';

export type EntrancePhase = 'closed' | 'flying' | 'arrived';

interface PalaceDoorEntranceProps {
  phase: EntrancePhase;
  onStartFlyThrough: () => void;
  onArrived: () => void;
  frameRef?: React.Ref<HTMLElement>;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GLIDE_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// 5 thickened sandstone masonry arch pairs spaced every 400px (-200px to -1800px).
// Each arch renders a front face + a 35px-deeper back masonry face (brightness ~0.85x) for physical stone depth.
const CORRIDOR_ARCHES = [
  {
    id: 1,
    zFrontClass: 'corridor-arch-z-1',
    zBackClass: 'corridor-arch-z-1-back',
    frontBrightness: 'brightness-[0.95]',
    backBrightness: 'brightness-[0.81]',
    fadeDelay: 0.95,
    fadeDuration: 0.26,
  },
  {
    id: 2,
    zFrontClass: 'corridor-arch-z-2',
    zBackClass: 'corridor-arch-z-2-back',
    frontBrightness: 'brightness-[0.90]',
    backBrightness: 'brightness-[0.76]',
    fadeDelay: 1.28,
    fadeDuration: 0.28,
  },
  {
    id: 3,
    zFrontClass: 'corridor-arch-z-3',
    zBackClass: 'corridor-arch-z-3-back',
    frontBrightness: 'brightness-[0.85]',
    backBrightness: 'brightness-[0.72]',
    fadeDelay: 1.62,
    fadeDuration: 0.3,
  },
  {
    id: 4,
    zFrontClass: 'corridor-arch-z-4',
    zBackClass: 'corridor-arch-z-4-back',
    frontBrightness: 'brightness-[0.80]',
    backBrightness: 'brightness-[0.68]',
    fadeDelay: 1.98,
    fadeDuration: 0.32,
  },
  {
    id: 5,
    zFrontClass: 'corridor-arch-z-5',
    zBackClass: 'corridor-arch-z-5-back',
    frontBrightness: 'brightness-[0.75]',
    backBrightness: 'brightness-[0.64]',
    fadeDelay: 2.34,
    fadeDuration: 0.36,
  },
] as const;

export function PalaceDoorEntrance({
  phase,
  onStartFlyThrough,
  onArrived,
  frameRef,
}: PalaceDoorEntranceProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hollowArchUrl, setHollowArchUrl] = useState<string | null>(null);
  const [hollowPalaceUrl, setHollowPalaceUrl] = useState<string | null>(null);
  const [petalsStarted, setPetalsStarted] = useState(false);

  // Extract true alpha-transparent hollow center PNGs once on mount
  useEffect(() => {
    let active = true;

    void extractHollowArchPng(WEDDING_IMAGES.sandstoneArch, {
      seedXRatio: 0.5,
      seedYRatio: 0.65,
      tolerance: 38,
      alsoClearOuterWhite: true,
    }).then((url) => {
      if (active) setHollowArchUrl(url);
    });

    void extractHollowArchPng(WEDDING_IMAGES.palaceFacade, {
      seedXRatio: 0.5,
      seedYRatio: 0.62,
      tolerance: 34,
      bounds: {
        minXRatio: 0.24,
        maxXRatio: 0.76,
        minYRatio: 0.36,
        maxYRatio: 0.88,
      },
    }).then((url) => {
      if (active) setHollowPalaceUrl(url);
    });

    return () => {
      active = false;
    };
  }, []);

  // Overlap petals at 1.95s while final arch clears, and unmount Door + #corridor-track cleanly at 2.9s
  useEffect(() => {
    if (phase !== 'flying') return;

    if (prefersReducedMotion) {
      setPetalsStarted(true);
      const t = window.setTimeout(() => onArrived(), 450);
      return () => window.clearTimeout(t);
    }

    const petalTimer = window.setTimeout(() => {
      setPetalsStarted(true);
    }, 1950);

    const arriveTimer = window.setTimeout(() => {
      onArrived();
    }, 2900);

    return () => {
      window.clearTimeout(petalTimer);
      window.clearTimeout(arriveTimer);
    };
  }, [phase, prefersReducedMotion, onArrived]);

  const isFlyingOrArrived = phase === 'flying' || phase === 'arrived';
  const showEntranceOverlays = phase !== 'arrived';

  const handleTapDoors = () => {
    if (phase !== 'closed') return;
    onStartFlyThrough();
  };

  const textTransition = (delaySec: number) => ({
    delay: phase === 'flying' && !prefersReducedMotion ? delaySec : 0,
    duration: prefersReducedMotion ? 0.25 : 0.62,
    ease: LUXURY_EASE,
  });

  return (
    <section
      ref={frameRef}
      aria-label="Palace entrance and Save the Date arrival"
      className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden select-none snap-start"
    >
      {/* =====================================================================
          LAYER 1 (GOLDEN-HOUR TEMPLE SAVE-THE-DATE LANDING SCREEN — Z-INDEX 0)
          Full-bleed antique South Indian temple & sacred Agni fire courtyard.
          Glides gently from scale 1.08 -> 1.0 (2.2s) during corridor handoff.
      ===================================================================== */}
      <div className="absolute inset-0 z-0 min-h-[100dvh] w-full overflow-hidden bg-[#F5EFE4]">
        {/* Parallax Temple Courtyard Artwork + Strictly Localized Live Flame Flicker */}
        <motion.div
          initial={{ scale: 1.08 }}
          animate={isFlyingOrArrived ? { scale: 1 } : { scale: 1.08 }}
          transition={{
            delay: phase === 'flying' && !prefersReducedMotion ? 0.5 : 0,
            duration: prefersReducedMotion ? 0.35 : 2.2,
            ease: LUXURY_EASE,
          }}
          className={`pointer-events-none absolute inset-0 w-full h-full origin-center ${
            phase === 'flying' ? 'will-change-transform' : ''
          }`}
        >
          <img
            src={WEDDING_IMAGES.saveTheDateTemple}
            alt="Antique South Indian temple courtyard at golden hour with hanging brass bells, carved stone pillars, and the couple beside the sacred Agni fire"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center border-0 outline-none temple-crisp-clarity"
          />

          {/* Left Hanging Brass Bell — localized soft-feathered pendulum sway + golden shimmer */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : { rotate: [-2.2, 2.2, -2.2] }
            }
            transition={{
              duration: 4.5,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="pointer-events-none absolute top-[2.5%] left-[11%] w-[12%] h-[19%] origin-top overflow-hidden temple-bell-patch"
          >
            <img
              src={WEDDING_IMAGES.saveTheDateTemple}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute object-cover object-center border-0 outline-none temple-crisp-clarity temple-bell-crop-left"
            />
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.22, 0.72, 0.22], scale: [0.9, 1.15, 0.9] }
              }
              transition={{
                duration: 4.5,
                ease: 'easeInOut',
                repeat: Infinity,
              }}
              className="absolute top-[60%] left-1/2 -translate-x-1/2 w-[54%] h-[22%] rounded-full temple-bell-shimmer"
            />
          </motion.div>

          {/* Right Hanging Brass Bell — localized soft-feathered pendulum sway + golden shimmer */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : { rotate: [2.2, -2.2, 2.2] }
            }
            transition={{
              duration: 5.1,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="pointer-events-none absolute top-[2.5%] right-[11%] w-[12%] h-[19%] origin-top overflow-hidden temple-bell-patch"
          >
            <img
              src={WEDDING_IMAGES.saveTheDateTemple}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute object-cover object-center border-0 outline-none temple-crisp-clarity temple-bell-crop-right"
            />
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [0.24, 0.75, 0.24], scale: [0.92, 1.14, 0.92] }
              }
              transition={{
                duration: 5.1,
                ease: 'easeInOut',
                repeat: Infinity,
              }}
              className="absolute top-[60%] left-1/2 -translate-x-1/2 w-[54%] h-[22%] rounded-full temple-bell-shimmer"
            />
          </motion.div>

          {/* Living, Burning Sacred Fire (Agni) — 3 overlapping organic flame tongues */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[13.5%] left-1/2 -translate-x-1/2 w-[14%] sm:w-[10.5%] h-[12.5%]"
          >
            {/* Soft warm ambient ember aura hugging the flames */}
            <div className="absolute inset-0 rounded-full agni-fire-glow animate-agni-flicker" />

            {/* Flame Tongue 1: Outer Warm Saffron (#FF6B00) */}
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scaleY: [0.92, 1.14, 0.96, 1.08, 0.92],
                      scaleX: [1.04, 0.94, 1.02, 0.97, 1.04],
                      skewX: [-3, 3, -1.5, 2, -3],
                      opacity: [0.68, 0.92, 0.74, 0.88, 0.68],
                    }
              }
              transition={{
                duration: 1.25,
                ease: 'easeInOut',
                repeat: Infinity,
              }}
              className="absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[78%] h-[82%] origin-bottom agni-flame-saffron"
            />

            {/* Flame Tongue 2: Mid Radiant Amber (#FFA726) */}
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scaleY: [0.96, 1.12, 0.92, 1.14, 0.96],
                      scaleX: [0.94, 1.04, 0.98, 1.02, 0.94],
                      skewX: [2.5, -3, 2, -2.5, 2.5],
                      opacity: [0.72, 0.95, 0.78, 0.92, 0.72],
                    }
              }
              transition={{
                duration: 1.05,
                ease: 'easeInOut',
                repeat: Infinity,
              }}
              className="absolute bottom-[10%] left-[47%] -translate-x-1/2 w-[58%] h-[74%] origin-bottom agni-flame-amber"
            />

            {/* Flame Tongue 3: Inner Bright Gold (#FFE082) */}
            <motion.span
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      scaleY: [0.92, 1.14, 0.98, 1.08, 0.92],
                      scaleX: [1.02, 0.94, 1.04, 0.96, 1.02],
                      skewX: [-2, 3, -2.5, 1.5, -2],
                      opacity: [0.76, 0.98, 0.82, 0.94, 0.76],
                    }
              }
              transition={{
                duration: 0.92,
                ease: 'easeInOut',
                repeat: Infinity,
              }}
              className="absolute bottom-[10%] left-[53%] -translate-x-1/2 w-[42%] h-[62%] origin-bottom agni-flame-gold"
            />
          </div>

          {/* Pulsing Warm Amber Reflection on Wet Stone Floor Below Fire Pit (bottom 2% to 12%) */}
          <motion.div
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: [0.3, 0.6, 0.38, 0.56, 0.3],
                    scaleX: [0.96, 1.05, 0.98, 1.03, 0.96],
                  }
            }
            transition={{
              duration: 1.75,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="pointer-events-none absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[24%] sm:w-[18%] h-[10%] rounded-full agni-stone-reflection"
          />

          {/* Pinpoint Carved Pillar Diya Flame Glows — Left Pillar */}
          <div
            aria-hidden="true"
            className="absolute left-[1.6%] sm:left-[2.4%] bottom-[57%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-a"
          />
          <div
            aria-hidden="true"
            className="absolute left-[1.6%] sm:left-[2.4%] bottom-[45%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-b"
          />
          <div
            aria-hidden="true"
            className="absolute left-[1.9%] sm:left-[2.7%] bottom-[34.5%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-c"
          />

          {/* Pinpoint Carved Pillar Diya Flame Glows — Right Pillar */}
          <div
            aria-hidden="true"
            className="absolute right-[1.6%] sm:right-[2.4%] bottom-[57%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-b"
          />
          <div
            aria-hidden="true"
            className="absolute right-[1.6%] sm:right-[2.4%] bottom-[45%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-c"
          />
          <div
            aria-hidden="true"
            className="absolute right-[1.9%] sm:right-[2.7%] bottom-[34.5%] w-5 h-5 sm:w-6 sm:h-6 rounded-full pillar-diya-glow animate-diya-flicker-a"
          />
        </motion.div>

        {/* Rising Golden-Amber Embers (18 tiny 1.5px-3px sparks rising from Agni fire into sunset sky) */}
        <SacredEmbersCanvas
          active={petalsStarted || phase === 'arrived'}
          emberCount={18}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Soft warm golden mist blending bottom of Temple Hero seamlessly into Antique Parchment (#F4E6CE) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[64px] temple-hero-bottom-mist"
        />

        {/* Save-the-Date Typography — nestled cleanly in the open parchment sky (top 12% to 48%) */}
        <div
          aria-hidden={phase === 'closed'}
          className={`absolute inset-x-0 top-[11%] bottom-[51%] z-20 max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-10 sm:px-14 ${
            phase === 'closed' ? 'opacity-0 invisible pointer-events-none' : ''
          }`}
        >
          {/* 1.9s: Sacred Invocation (#6B4423 antique bronze) */}
          <motion.p
            lang="kn"
            initial={{ opacity: 0, y: 10 }}
            animate={
              isFlyingOrArrived
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={textTransition(1.9)}
            className="font-kannada text-[11px] sm:text-[13px] tracking-[0.08em] text-[#6B4423] temple-subtle-parchment-shadow"
          >
            {COUPLE_DETAILS.invocation}
          </motion.p>

          {/* 2.1s: SAVE the DATE (rich temple maroon #5C1D1B, italic lowercase 'the') */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={
              isFlyingOrArrived
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={textTransition(2.1)}
            className="mt-2.5 sm:mt-3.5 font-display text-[19px] sm:text-[26px] leading-none tracking-[0.22em] text-[#5C1D1B] font-medium temple-subtle-parchment-shadow"
          >
            <span>SAVE</span>
            <span className="italic font-normal tracking-normal lowercase text-[#6B3320] mx-2 text-[22px] sm:text-[30px]">
              the
            </span>
            <span>DATE</span>
          </motion.p>

          {/* 2.3s: PRASAD & POOJA (wide-tracked serif in deep antique espresso #2C1810) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={
              isFlyingOrArrived
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={textTransition(2.3)}
            className="flex flex-col items-center"
          >
            <h1 className="mt-2.5 sm:mt-3.5 font-display font-medium text-[31px] sm:text-[46px] md:text-[50px] leading-[1.1] tracking-[0.17em] uppercase text-[#2C1810] temple-parchment-text-shadow text-balance">
              POOJA{' '}
              <span className="italic font-normal text-[#8B5A24]">&amp;</span>{' '}
              PRASAD
            </h1>

            <div aria-hidden="true" className="flex items-center gap-3 my-3 sm:my-3.5">
              <span className="w-9 sm:w-12 h-px bg-[#7A4F25]/55" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#8E5D28]" />
              <span className="w-9 sm:w-12 h-px bg-[#7A4F25]/55" />
            </div>
          </motion.div>

          {/* 2.5s: 24th – 27th DECEMBER, 2026  •  SINDAGI (clean small-caps #4A2E1B) */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={
              isFlyingOrArrived
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 10 }
            }
            transition={textTransition(2.5)}
            className="font-display font-semibold text-[13px] sm:text-[17px] leading-snug tracking-[0.15em] text-[#4A2E1B] temple-small-caps temple-subtle-parchment-shadow tabular-nums"
          >
            24th – 27th DECEMBER, 2026
            <span aria-hidden="true" className="mx-2 text-[#8B5A24]">
              •
            </span>
            SINDAGI
          </motion.p>
        </div>
      </div>

      {/* =====================================================================
          LAYER 2 (TRUE FULL-VIEWPORT CSS 3D SANDSTONE CORRIDOR — Z-INDEX 10)
          Strictly behind z-30 Peacock Door from initial render (no reload flash).
          All 4 enclosing planes span z = 0px -> -2000px flush to viewport edges,
          staying solid at opacity: 1 until the camera clears Arch 5 (-1800px).
      ===================================================================== */}
      {showEntranceOverlays && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden corridor-3d-stage"
        >
          <motion.div
            id="corridor-track"
            initial={{ z: 0 }}
            animate={{
              z:
                phase === 'flying'
                  ? prefersReducedMotion
                    ? 400
                    : 2350
                  : 0,
            }}
            transition={{
              delay: phase === 'flying' && !prefersReducedMotion ? 0.35 : 0,
              duration: prefersReducedMotion ? 0.35 : 2.4,
              ease: GLIDE_EASE,
            }}
            className="absolute inset-0 w-full h-full corridor-3d-track will-change-transform"
          >
            {/* 1. LEFT SANDSTONE CORRIDOR WALL (z = 0px to -2000px, flush left: 0) */}
            <div className="absolute top-0 left-0 w-[2000px] h-full corridor-wall-left">
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                transition={{
                  delay: phase === 'flying' && !prefersReducedMotion ? 2.5 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.34,
                  ease: 'easeOut',
                }}
                className="w-full h-full corridor-wall-surface-left"
              />
            </div>

            {/* 2. RIGHT SANDSTONE CORRIDOR WALL (z = 0px to -2000px, flush right: 0) */}
            <div className="absolute top-0 right-0 w-[2000px] h-full corridor-wall-right">
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                transition={{
                  delay: phase === 'flying' && !prefersReducedMotion ? 2.5 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.34,
                  ease: 'easeOut',
                }}
                className="w-full h-full corridor-wall-surface-right"
              />
            </div>

            {/* 3. TOP COFFERED SANDSTONE CEILING (z = 0px to -2000px, flush top: 0) */}
            <div className="absolute top-0 left-0 w-full h-[2000px] corridor-ceiling-plane">
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                transition={{
                  delay: phase === 'flying' && !prefersReducedMotion ? 2.5 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.34,
                  ease: 'easeOut',
                }}
                className="w-full h-full corridor-ceiling-surface"
              />
            </div>

            {/* 4. BOTTOM SUNLIT SANDSTONE FLAGSTONE FLOOR (z = 0px to -2000px, flush bottom: 0) */}
            <div className="absolute bottom-0 left-0 w-full h-[2000px] corridor-floor-plane">
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                transition={{
                  delay: phase === 'flying' && !prefersReducedMotion ? 2.42 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.38,
                  ease: 'easeOut',
                }}
                className="w-full h-full corridor-floor-surface"
              />
            </div>

            {/* 5 Thickened Sandstone Masonry Arch Pairs (-1800px to -200px, back-to-front).
                Every arch has a 35px-deeper shaded back face + extends height: 106%, top: -2% into the floor! */}
            {[...CORRIDOR_ARCHES].reverse().map((arch) => (
              <div key={arch.id} className="absolute inset-0 corridor-3d-track">
                {/* Back masonry thickness plane (z - 35px, brightness ~0.85x) */}
                <div className={`absolute inset-0 ${arch.zBackClass}`}>
                  <motion.div
                    initial={{ opacity: 1 }}
                    animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                    transition={{
                      delay:
                        phase === 'flying' && !prefersReducedMotion
                          ? arch.fadeDelay
                          : 0,
                      duration: prefersReducedMotion ? 0.25 : arch.fadeDuration,
                      ease: 'easeOut',
                    }}
                    className="relative w-full h-full corridor-arch-mask"
                  >
                    <img
                      src={hollowArchUrl ?? WEDDING_IMAGES.sandstoneArch}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`absolute left-0 -top-[2%] w-full h-[106%] max-w-none object-fill border-0 outline-none ${arch.backBrightness} ${
                        hollowArchUrl ? '' : 'mix-blend-multiply'
                      }`}
                    />
                  </motion.div>
                </div>

                {/* Front sculpted sandstone arch plane (z) */}
                <div className={`absolute inset-0 ${arch.zFrontClass}`}>
                  <motion.div
                    initial={{ opacity: 1 }}
                    animate={{ opacity: phase === 'flying' ? 0 : 1 }}
                    transition={{
                      delay:
                        phase === 'flying' && !prefersReducedMotion
                          ? arch.fadeDelay
                          : 0,
                      duration: prefersReducedMotion ? 0.25 : arch.fadeDuration,
                      ease: 'easeOut',
                    }}
                    className="relative w-full h-full corridor-arch-mask"
                  >
                    <img
                      src={hollowArchUrl ?? WEDDING_IMAGES.sandstoneArch}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`absolute left-0 -top-[2%] w-full h-[106%] max-w-none object-fill border-0 outline-none ${arch.frontBrightness} ${
                        hollowArchUrl ? '' : 'mix-blend-multiply'
                      }`}
                    />
                  </motion.div>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Subtle warm interior depth vignette fading out smoothly as the camera clears Arch 5 */}
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: phase === 'flying' ? 0 : 0.85 }}
            transition={{
              delay: phase === 'flying' && !prefersReducedMotion ? 2.1 : 0,
              duration: prefersReducedMotion ? 0.25 : 0.65,
              ease: LUXURY_EASE,
            }}
            className="pointer-events-none absolute inset-0 corridor-depth-vignette"
          />
        </div>
      )}

      {/* =====================================================================
          LAYER 3 (PEACOCK PALACE DOOR — Z-INDEX 30)
          Strictly above z-10 #corridor-track with opaque closed-state door
          backing so the raw 3D corridor box never flashes during page reload.
      ===================================================================== */}
      {showEntranceOverlays && (
        <motion.div
          initial={{ scale: 1, opacity: 1 }}
          animate={
            phase === 'flying'
              ? {
                  scale: prefersReducedMotion ? 1.08 : 2.6,
                  opacity: 0,
                }
              : { scale: 1, opacity: 1 }
          }
          transition={{
            delay: phase === 'flying' && !prefersReducedMotion ? 0.45 : 0,
            duration: prefersReducedMotion ? 0.3 : 0.55,
            ease: GLIDE_EASE,
          }}
          className={`absolute inset-0 z-30 isolate flex items-center justify-center origin-center will-change-transform ${
            phase === 'flying' ? 'pointer-events-none' : ''
          }`}
        >
          {/* Opaque warm paper side wings on wide desktop monitors so Layer 2 only shows through the open doorway */}
          <div className="relative h-full w-full flex items-center justify-center">
            <div
              aria-hidden="true"
              className="hidden sm:block flex-1 h-full bg-[#F8F3E8] paper-texture-ivory"
            />

            {/* Exact 9:16 peacock-and-lotus palace entrance stage */}
            <div
              className={`relative h-full max-h-[100dvh] aspect-[9/16] max-w-none shrink-0 overflow-hidden ${
                phase === 'closed' ? 'bg-[#F8F3E8]' : ''
              }`}
            >
              {/* Peacock-feather arch & pink lotus side panels (hollow doorway cutout reveals the 3D tunnel!) */}
              <img
                src={hollowPalaceUrl ?? WEDDING_IMAGES.palaceFacade}
                alt="Ornate hand-painted Indian palace entrance with peacock-feather arch and pink lotus side panels"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-fill pointer-events-none z-10"
              />

              {/* Arched Doorway Opening Recess + 3D Double Wooden Doors (perspective: 1400px) */}
              <div className="absolute left-[26.2%] right-[26.2%] top-[37.4%] bottom-[12.6%] z-20 overflow-visible">
                <div
                  role="button"
                  tabIndex={phase === 'closed' ? 0 : -1}
                  onClick={handleTapDoors}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTapDoors();
                    }
                  }}
                  aria-label="Tap the palace doors to open Pooja and Prasad's wedding invitation"
                  className="relative w-full h-full flex [perspective:1400px] [transform-style:preserve-3d] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-t-[16%]"
                >
                  {/* Left Carved Wooden Door Leaf (0.0s -> 0.9s) */}
                  <motion.div
                    initial={{ rotateY: 0 }}
                    animate={{
                      rotateY:
                        phase === 'flying'
                          ? prefersReducedMotion
                            ? -20
                            : -110
                          : 0,
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.3 : 0.9,
                      ease: LUXURY_EASE,
                    }}
                    className="relative w-1/2 h-full origin-left overflow-hidden rounded-tl-[16%] bg-[#4B2C1B] shadow-[inset_-3px_0_10px_rgba(20,10,5,0.52)] will-change-transform [transform-style:preserve-3d]"
                  >
                    <img
                      src={WEDDING_IMAGES.carvedDoors}
                      alt="Left carved teakwood palace door"
                      referrerPolicy="no-referrer"
                      className="absolute top-0 left-0 w-[200%] max-w-none h-full object-cover"
                    />
                  </motion.div>

                  {/* Right Carved Wooden Door Leaf (0.0s -> 0.9s) */}
                  <motion.div
                    initial={{ rotateY: 0 }}
                    animate={{
                      rotateY:
                        phase === 'flying'
                          ? prefersReducedMotion
                            ? 20
                            : 110
                          : 0,
                    }}
                    transition={{
                      duration: prefersReducedMotion ? 0.3 : 0.9,
                      ease: LUXURY_EASE,
                    }}
                    className="relative w-1/2 h-full origin-right overflow-hidden rounded-tr-[16%] bg-[#4B2C1B] shadow-[inset_3px_0_10px_rgba(20,10,5,0.52)] will-change-transform [transform-style:preserve-3d]"
                  >
                    <img
                      src={WEDDING_IMAGES.carvedDoors}
                      alt="Right carved teakwood palace door"
                      referrerPolicy="no-referrer"
                      className="absolute top-0 right-0 w-[200%] max-w-none h-full object-cover"
                    />
                  </motion.div>
                </div>
              </div>

              {/* Subtle unboxed cue along the bottom threshold — fades out cleanly on tap */}
              <motion.div
                initial={{ opacity: 1 }}
                animate={{ opacity: phase === 'closed' ? 1 : 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="pointer-events-none absolute bottom-[4.2%] inset-x-0 z-20 flex justify-center"
              >
                <span className="font-label text-[10px] tracking-[2.4px] uppercase text-[#5A4216]/90">
                  Tap doors to open
                </span>
              </motion.div>
            </div>

            <div
              aria-hidden="true"
              className="hidden sm:block flex-1 h-full bg-[#F8F3E8] paper-texture-ivory"
            />
          </div>
        </motion.div>
      )}
    </section>
  );
}
