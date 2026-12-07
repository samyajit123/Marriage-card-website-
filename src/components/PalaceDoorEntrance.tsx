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

const INVOCATION_AKSHARAS = [
  '||',
  '\u00A0',
  'ಶ್ರೀ',
  '\u00A0',
  'ಯ',
  'ಲ್ಲ',
  'ಮ್ಮ',
  '\u00A0',
  'ದೇ',
  'ವಿ',
  '\u00A0',
  'ಪ್ರ',
  'ಸ',
  'ನ್ನ',
  '\u00A0',
  '||',
] as const;

const CASCADING_BELLS = [
  {
    id: 'left-outer',
    positionClass: 'left-[4.5%] sm:left-[6%]',
    chainHeightClass: 'h-[62px] sm:h-[92px]',
    bellSizeClass: 'w-[18px] h-[22px] sm:w-[23px] sm:h-[28px]',
    dropDelay: 0.08,
    swayDuration: 3.4,
    swayDelay: 0.0,
    swayRange: [-4, 4, -4] as number[],
  },
  {
    id: 'left-inner',
    positionClass: 'left-[13.5%] sm:left-[16%]',
    chainHeightClass: 'h-[36px] sm:h-[54px]',
    bellSizeClass: 'w-[15px] h-[19px] sm:w-[19px] sm:h-[23px]',
    dropDelay: 0.18,
    swayDuration: 3.55,
    swayDelay: 0.28,
    swayRange: [-3.6, 4, -3.6] as number[],
  },
  {
    id: 'right-inner',
    positionClass: 'right-[13.5%] sm:right-[16%]',
    chainHeightClass: 'h-[36px] sm:h-[54px]',
    bellSizeClass: 'w-[15px] h-[19px] sm:w-[19px] sm:h-[23px]',
    dropDelay: 0.22,
    swayDuration: 3.55,
    swayDelay: 0.45,
    swayRange: [4, -3.6, 4] as number[],
  },
  {
    id: 'right-outer',
    positionClass: 'right-[4.5%] sm:right-[6%]',
    chainHeightClass: 'h-[62px] sm:h-[92px]',
    bellSizeClass: 'w-[18px] h-[22px] sm:w-[23px] sm:h-[28px]',
    dropDelay: 0.12,
    swayDuration: 3.4,
    swayDelay: 0.35,
    swayRange: [4, -4, 4] as number[],
  },
] as const;

function CascadingTempleBells({
  visible,
  prefersReducedMotion,
}: {
  visible: boolean;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[34%] overflow-visible"
    >
      {CASCADING_BELLS.map((bell) => (
        <motion.div
          key={bell.id}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -35 }
          }
          animate={
            visible
              ? { opacity: 1, y: 0 }
              : prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -35 }
          }
          transition={{
            delay: visible && !prefersReducedMotion ? bell.dropDelay : 0,
            duration: prefersReducedMotion ? 0.25 : 0.95,
            ease: LUXURY_EASE,
          }}
          className={`absolute top-0 ${bell.positionClass}`}
        >
          <motion.div
            animate={
              prefersReducedMotion || !visible
                ? undefined
                : { rotate: bell.swayRange }
            }
            transition={{
              duration: bell.swayDuration,
              delay: bell.swayDelay,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="flex flex-col items-center origin-top will-change-transform"
          >
            {/* Slender antique-gold beaded temple chain */}
            <svg
              viewBox="0 0 10 90"
              fill="none"
              preserveAspectRatio="none"
              className={`w-[6px] ${bell.chainHeightClass} drop-shadow-[0_1px_3px_rgba(68,38,10,0.35)]`}
            >
              <line
                x1="5"
                y1="0"
                x2="5"
                y2="88"
                stroke="#B8832E"
                strokeWidth="1.25"
              />
              {[12, 26, 40, 54, 68, 82].map((cy) => (
                <circle
                  key={cy}
                  cx="5"
                  cy={cy}
                  r="1.45"
                  fill="#E4BA62"
                  stroke="#8C5916"
                  strokeWidth="0.6"
                />
              ))}
            </svg>

            {/* Finely sculpted brass temple bell */}
            <svg
              viewBox="0 0 32 38"
              fill="none"
              className={`${bell.bellSizeClass} -mt-[2px] drop-shadow-[0_3px_5px_rgba(64,34,10,0.42)]`}
            >
              <defs>
                <linearGradient
                  id={`brassBell-${bell.id}`}
                  x1="12%"
                  y1="0%"
                  x2="88%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#8E5B18" />
                  <stop offset="32%" stopColor="#E6BC63" />
                  <stop offset="56%" stopColor="#FFF0B8" />
                  <stop offset="80%" stopColor="#B87E26" />
                  <stop offset="100%" stopColor="#6D410E" />
                </linearGradient>
              </defs>
              {/* Top hanging loop & kalasha finial */}
              <circle
                cx="16"
                cy="3.2"
                r="2.2"
                stroke="#A06B1E"
                strokeWidth="1.2"
                fill="#E8C26A"
              />
              <path
                d="M13 7.5 C13.5 5.2 18.5 5.2 19 7.5 Z"
                fill={`url(#brassBell-${bell.id})`}
              />
              {/* Main sculpted temple bell dome & flared rim */}
              <path
                d="M11.5 8.5 C9.2 11.5 8.2 18.5 5.6 24.5 C4.5 26.8 3.2 28.2 2.4 29.2 C6.5 31.2 25.5 31.2 29.6 29.2 C28.8 28.2 27.5 26.8 26.4 24.5 C23.8 18.5 22.8 11.5 20.5 8.5 C18.5 7.2 13.5 7.2 11.5 8.5 Z"
                fill={`url(#brassBell-${bell.id})`}
                stroke="#7A4B12"
                strokeWidth="0.9"
              />
              {/* Carved horizontal brass bands */}
              <path
                d="M9.4 17.5 C13.2 18.7 18.8 18.7 22.6 17.5"
                stroke="#74440E"
                strokeWidth="0.9"
                opacity="0.72"
              />
              <path
                d="M6.4 25.2 C12.4 26.8 19.6 26.8 25.6 25.2"
                stroke="#FFF3C8"
                strokeWidth="0.9"
                opacity="0.65"
              />
              {/* Brass clapper bead */}
              <circle
                cx="16"
                cy="33.2"
                r="2.3"
                fill="#C48A2C"
                stroke="#6E4110"
                strokeWidth="0.8"
              />
            </svg>
          </motion.div>
        </motion.div>
      ))}
    </div>
  );
}

function GaneshaMandalaCrest({
  visible,
  prefersReducedMotion,
}: {
  visible: boolean;
  prefersReducedMotion: boolean | null;
}) {
  const petalAngles = [
    0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270,
    292.5, 315, 337.5,
  ];

  return (
    <div className="relative flex items-center justify-center w-[66px] h-[66px] sm:w-[86px] sm:h-[86px] mb-1 sm:mb-1.5 shrink-0">
      {/* Soft warm golden sun-aura pulsing gently behind Om -> Ganesha */}
      <motion.span
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={
          !visible
            ? { opacity: 0, scale: 0.7 }
            : prefersReducedMotion
            ? { opacity: 0.65, scale: 1 }
            : { opacity: [0.42, 0.88, 0.42], scale: [0.9, 1.14, 0.9] }
        }
        transition={
          !visible || prefersReducedMotion
            ? { duration: 0.3 }
            : {
                duration: 4.2,
                ease: 'easeInOut',
                repeat: Infinity,
              }
        }
        className="pointer-events-none absolute -inset-3 rounded-full ganesha-sun-aura"
      />

      {/* Circular filigree lotus mandala halo unfolding smoothly as Om morphs into Ganesha, then rotating 360deg over 30s */}
      <motion.div
        aria-hidden="true"
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.62, rotate: -24 }
        }
        animate={
          visible
            ? { opacity: 1, scale: 1, rotate: 0 }
            : prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.62, rotate: -24 }
        }
        transition={{
          delay: visible && !prefersReducedMotion ? 0.52 : 0,
          duration: prefersReducedMotion ? 0.25 : 0.85,
          ease: LUXURY_EASE,
        }}
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <svg
          viewBox="0 0 120 120"
          fill="none"
          className="w-full h-full animate-mandala-spin drop-shadow-[0_1px_6px_rgba(245,239,228,0.85)]"
        >
          <defs>
            <linearGradient
              id="ganeshaMandalaGold"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#9A641A" />
              <stop offset="48%" stopColor="#C89336" />
              <stop offset="100%" stopColor="#8A5516" />
            </linearGradient>
          </defs>

          {/* Fine outer dotted filigree ring */}
          <circle
            cx="60"
            cy="60"
            r="55.5"
            stroke="url(#ganeshaMandalaGold)"
            strokeWidth="0.85"
            strokeDasharray="1.8 3.2"
            opacity="0.86"
          />
          {/* Primary ornate circular rim */}
          <circle
            cx="60"
            cy="60"
            r="50.5"
            stroke="url(#ganeshaMandalaGold)"
            strokeWidth="1.05"
            opacity="0.92"
          />
          <circle
            cx="60"
            cy="60"
            r="35.5"
            stroke="url(#ganeshaMandalaGold)"
            strokeWidth="0.8"
            opacity="0.72"
          />

          {/* 16 delicate lotus petals & scalloped finials radiating around Ganesha */}
          {petalAngles.map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 60)`}>
              <path
                d="M60 9.5 C63 14.5 64 19.5 60 24 C56 19.5 57 14.5 60 9.5 Z"
                stroke="url(#ganeshaMandalaGold)"
                strokeWidth="0.95"
                fill="rgba(232, 190, 102, 0.14)"
              />
              <circle cx="60" cy="6.2" r="1.15" fill="#B67E26" opacity="0.9" />
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Phase 1 (0.0s -> 0.55s): Antique-gold fine-line ॐ (Om) drawing itself in, then morphing cleanly into Ganesha */}
      {!prefersReducedMotion && (
        <motion.svg
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.84 }}
          animate={
            visible
              ? {
                  opacity: [0, 1, 1, 0],
                  scale: [0.84, 1, 1.03, 1.12],
                }
              : { opacity: 0, scale: 0.84 }
          }
          transition={{
            duration: 1.05,
            times: [0, 0.22, 0.58, 1],
            ease: LUXURY_EASE,
          }}
          className="pointer-events-none absolute z-10 w-[56%] h-[56%] drop-shadow-[0_1px_5px_rgba(245,239,228,0.92)]"
        >
          <defs>
            <linearGradient
              id="omMorphGold"
              x1="15%"
              y1="5%"
              x2="85%"
              y2="95%"
            >
              <stop offset="0%" stopColor="#8A5516" />
              <stop offset="50%" stopColor="#C89234" />
              <stop offset="100%" stopColor="#6D3F10" />
            </linearGradient>
          </defs>

          {/* Calligraphic Devanagari ॐ body */}
          <motion.path
            d="M25 36 C32 27 49 27 52 37 C54 44 46 49 38 50 C50 51 58 60 53 71 C48 81 32 82 22 72 C17 67 17 62 20 58"
            stroke="url(#omMorphGold)"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={visible ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.48, ease: LUXURY_EASE }}
          />
          {/* Sweeping right sacred plume */}
          <motion.path
            d="M49 50 C60 44 73 46 78 56 C82 65 76 77 66 77 C60 77 57 73 59 68"
            stroke="url(#omMorphGold)"
            strokeWidth="2.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={visible ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ delay: 0.16, duration: 0.36, ease: LUXURY_EASE }}
          />
          {/* Chandrabindu crescent */}
          <motion.path
            d="M47 22 C54 29 67 29 74 22"
            stroke="url(#omMorphGold)"
            strokeWidth="2.6"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={visible ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ delay: 0.28, duration: 0.26, ease: LUXURY_EASE }}
          />
          {/* Sacred Bindu */}
          <motion.circle
            cx="60.5"
            cy="17"
            r="2.6"
            fill="url(#omMorphGold)"
            initial={{ scale: 0, opacity: 0 }}
            animate={
              visible ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }
            }
            transition={{ delay: 0.36, duration: 0.2, ease: 'easeOut' }}
          />
        </motion.svg>
      )}

      {/* Phase 2 (0.52s -> 1.15s): Finely detailed antique-gold line-art Lord Ganesha unfolding out of the Om */}
      <motion.svg
        viewBox="0 0 100 100"
        fill="none"
        role="img"
        aria-label="Auspicious antique-gold line-art emblem of Lord Ganesha unfolding from Om"
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.86 }
        }
        animate={
          visible
            ? { opacity: 1, scale: 1 }
            : prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.86 }
        }
        transition={{
          delay: visible && !prefersReducedMotion ? 0.5 : 0,
          duration: prefersReducedMotion ? 0.25 : 0.65,
          ease: LUXURY_EASE,
        }}
        className="relative z-10 w-[56%] h-[56%] drop-shadow-[0_1px_5px_rgba(245,239,228,0.92)]"
      >
        <defs>
          <linearGradient
            id="ganeshaInkGold"
            x1="15%"
            y1="5%"
            x2="85%"
            y2="95%"
          >
            <stop offset="0%" stopColor="#855115" />
            <stop offset="45%" stopColor="#B87E24" />
            <stop offset="100%" stopColor="#6D3F10" />
          </linearGradient>
        </defs>

        {/* Three-tier sacred Mukuta (Crown) */}
        <path
          d="M50 10 C52 14 53 16 50 19 C47 16 48 14 50 10 Z"
          fill="url(#ganeshaInkGold)"
        />
        <motion.path
          d="M42 23 C45 19.5 55 19.5 58 23"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.1"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.55 : 0,
            duration: 0.45,
            ease: LUXURY_EASE,
          }}
        />
        <motion.path
          d="M38 28.5 C43 24.5 57 24.5 62 28.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.58 : 0,
            duration: 0.48,
            ease: LUXURY_EASE,
          }}
        />
        <motion.path
          d="M35 34.5 C42 30.5 58 30.5 65 34.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.1"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.62 : 0,
            duration: 0.48,
            ease: LUXURY_EASE,
          }}
        />

        {/* Tilak / Sacred forehead mark */}
        <path
          d="M50 35.5 L50 40.5"
          stroke="#9E3B18"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="50" cy="43.5" r="1.25" fill="#9E3B18" />

        {/* Graceful left & right fanned elephant ears */}
        <motion.path
          d="M35 39 C22 36 16 45 20 55 C23 62 31 62 36 57"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.56 : 0,
            duration: 0.58,
            ease: LUXURY_EASE,
          }}
        />
        <path
          d="M31 44 C24 44 22 50 25 54"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.8"
        />
        <motion.path
          d="M65 39 C78 36 84 45 80 55 C77 62 69 62 64 57"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.56 : 0,
            duration: 0.58,
            ease: LUXURY_EASE,
          }}
        />
        <path
          d="M69 44 C76 44 78 50 75 54"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Serene arched brows & closed contemplative eyes */}
        <path
          d="M38 44.5 C41 42 44.5 42.5 46.5 44.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M62 44.5 C59 42 55.5 42.5 53.5 44.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Iconic sweeping curved trunk (unfolding directly out of Om's central curve) */}
        <motion.path
          d="M46 47 C48.5 54 49 62 45 68 C41.5 73 35 73 33.5 68.5 C32.5 65.5 35.5 63 38 64.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.5 : 0,
            duration: 0.62,
            ease: LUXURY_EASE,
          }}
        />
        <motion.path
          d="M54 47 C56 54 55.5 63.5 50.5 70 C45.5 76.5 35.5 77 31 71.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.85"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.54 : 0,
            duration: 0.6,
            ease: LUXURY_EASE,
          }}
        />

        {/* Delicate tusk & radiant lotus seat arc */}
        <path
          d="M57 54.5 C60.5 56 62 59 60.5 61.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <motion.path
          d="M31 82 C39 76.5 61 76.5 69 82"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
          animate={{ pathLength: visible ? 1 : 0 }}
          transition={{
            delay: visible && !prefersReducedMotion ? 0.65 : 0,
            duration: 0.45,
            ease: LUXURY_EASE,
          }}
        />
        <path
          d="M37 86.5 C44 82.5 56 82.5 63 86.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="50" cy="90" r="1.6" fill="url(#ganeshaInkGold)" />
      </motion.svg>
    </div>
  );
}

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
  const isArrived = phase === 'arrived';
  const showEntranceOverlays = phase !== 'arrived';

  const handleTapDoors = () => {
    if (phase !== 'closed') return;
    onStartFlyThrough();
  };

  return (
    <section
      ref={frameRef}
      aria-label="Palace entrance and Save the Date arrival"
      className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden select-none snap-start"
    >
      {/* =====================================================================
          LAYER 1 (GOLDEN-HOUR TEMPLE SAVE-THE-DATE LANDING SCREEN — Z-INDEX 0)
          Full-bleed antique South Indian temple & sacred Agni fire courtyard.
          Performs a downward camera settle (y: -22 -> 0, scale: 1.06 -> 1.0 over 1.4s)
          as the 3D pillars finish parting, followed by an 8s breathing zoom (1.0 -> 1.04).
      ===================================================================== */}
      <div className="absolute inset-0 z-0 min-h-[100dvh] w-full overflow-hidden bg-[#F5EFE4]">
        {/* Parallax Temple Courtyard Artwork + Downward Camera Settle + 8s Breath + Bells + Live Flame */}
        <motion.div
          initial={
            prefersReducedMotion ? { y: 0, scale: 1 } : { y: -22, scale: 1.06 }
          }
          animate={
            isArrived
              ? { y: 0, scale: 1 }
              : prefersReducedMotion
              ? { y: 0, scale: 1 }
              : { y: -22, scale: 1.06 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.3 : 1.4,
            ease: LUXURY_EASE,
          }}
          className={`pointer-events-none absolute inset-0 w-full h-full origin-center ${
            phase === 'flying' || isArrived ? 'will-change-transform' : ''
          }`}
        >
          <div
            className={`relative w-full h-full origin-center ${
              isArrived ? 'animate-temple-breath' : ''
            }`}
          >
            <img
              src={WEDDING_IMAGES.saveTheDateTemple}
              alt="Antique South Indian temple courtyard at golden hour with hanging brass bells, carved stone pillars, and the couple beside the sacred Agni fire"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center border-0 outline-none temple-crisp-clarity"
            />

            {/* Left Hanging Brass Bell — localized soft-feathered pendulum sway (-4deg <-> 4deg, 3.4s) */}
            <motion.div
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { rotate: [-4, 4, -4] }
              }
              transition={{
                duration: 3.4,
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
                  duration: 3.4,
                  ease: 'easeInOut',
                  repeat: Infinity,
                }}
                className="absolute top-[60%] left-1/2 -translate-x-1/2 w-[54%] h-[22%] rounded-full temple-bell-shimmer"
              />
            </motion.div>

            {/* Right Hanging Brass Bell — offset pendulum breeze sway (4deg <-> -4deg, 3.6s) */}
            <motion.div
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { rotate: [4, -4, 4] }
              }
              transition={{
                duration: 3.6,
                delay: 0.4,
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
                  duration: 3.6,
                  delay: 0.4,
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
          </div>
        </motion.div>

        {/* Rising Golden Fire Embers (17) + Drifting Rose & Marigold Petals across the upper arch (5) */}
        <SacredEmbersCanvas
          active={petalsStarted || phase === 'arrived'}
          emberCount={17}
          petalCount={5}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        />

        {/* Cascading Hanging Brass Temple Bells dropping smoothly on golden chains */}
        <CascadingTempleBells
          visible={isArrived}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Soft warm golden mist blending bottom of Temple Hero seamlessly into Antique Parchment (#F4E6CE) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[64px] temple-hero-bottom-mist"
        />

        {/* Om -> Ganesha Mandala Crest + Choreographed Character-by-Character Mantra & Stacked 3-Line Ink Reveal */}
        <div
          aria-hidden={!isArrived}
          className={`absolute inset-x-0 top-[4.5%] bottom-[44.5%] z-20 max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-10 sm:px-14 ${
            phase === 'closed' ? 'opacity-0 invisible pointer-events-none' : ''
          }`}
        >
          {/* 0.0s: Golden ॐ drawing in and morphing smoothly into Lord Ganesha inside 30s rotating mandala halo */}
          <GaneshaMandalaCrest
            visible={isArrived}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* 0.3s: Character-by-character Kannada mantra reveal right below Ganesha */}
          <p
            lang="kn"
            aria-label={COUPLE_DETAILS.invocation}
            className="mt-0.5 font-kannada text-[11px] sm:text-[13px] tracking-[0.06em] text-[#8A5A1C] font-medium temple-subtle-parchment-shadow"
          >
            {INVOCATION_AKSHARAS.map((cluster, idx) => (
              <motion.span
                key={`${cluster}-${idx}`}
                aria-hidden="true"
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 3 }
                }
                animate={
                  isArrived
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 3 }
                }
                transition={{
                  delay:
                    isArrived && !prefersReducedMotion
                      ? 0.3 + idx * 0.036
                      : 0,
                  duration: prefersReducedMotion ? 0.2 : 0.34,
                  ease: LUXURY_EASE,
                }}
                className="inline-block"
              >
                {cluster}
              </motion.span>
            ))}
          </p>

          {/* 0.7s: SAVE the DATE left-to-right calligraphy ink wipe (0.75s) */}
          <motion.p
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
            }
            animate={
              isArrived
                ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
                : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
            }
            transition={{
              delay: isArrived && !prefersReducedMotion ? 0.7 : 0,
              duration: prefersReducedMotion ? 0.25 : 0.75,
              ease: LUXURY_EASE,
            }}
            className="mt-1.5 sm:mt-2 font-display text-[15px] sm:text-[21px] leading-none tracking-[0.22em] text-[#5C1D1B] font-medium temple-subtle-parchment-shadow"
          >
            <span>SAVE</span>
            <span className="italic font-normal tracking-normal lowercase text-[#6B3320] mx-2 text-[18px] sm:text-[25px]">
              the
            </span>
            <span>DATE</span>
          </motion.p>

          {/* 1.05s: Centered Editorial 3-Line Vertical Stack — POOJA / & / PRASHAD with sequential L->R ink sweep */}
          <h1
            aria-label="Pooja and Prashad"
            className="mt-2 sm:mt-2.5 flex flex-col items-center justify-center"
          >
            {/* Line 1: POOJA — large Cinzel display serif, wide tracking, L->R ink sweep (0.7s) */}
            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
              }
              animate={
                isArrived
                  ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 1.05 : 0,
                duration: prefersReducedMotion ? 0.25 : 0.7,
                ease: LUXURY_EASE,
              }}
              className="block font-royal font-semibold text-[28px] sm:text-[42px] md:text-[46px] leading-[1.02] tracking-[0.22em] pl-[0.22em] uppercase temple-gold-sheen-text"
            >
              POOJA
            </motion.span>

            {/* Line 2: & — ornate Cormorant italic ampersand in warm antique gold, center bloom (0.4s) */}
            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.65 }
              }
              animate={
                isArrived
                  ? { opacity: 1, scale: 1 }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.65 }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 1.48 : 0,
                duration: prefersReducedMotion ? 0.2 : 0.4,
                ease: LUXURY_EASE,
              }}
              className="block font-display italic font-medium text-[22px] sm:text-[31px] md:text-[34px] leading-[0.95] my-0.5 sm:my-1 temple-gold-ampersand-text"
            >
              &amp;
            </motion.span>

            {/* Line 3: PRASHAD — matching large Cinzel display serif, wide tracking, L->R ink sweep (0.7s) */}
            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
              }
              animate={
                isArrived
                  ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 1.62 : 0,
                duration: prefersReducedMotion ? 0.25 : 0.7,
                ease: LUXURY_EASE,
              }}
              className="block font-royal font-semibold text-[28px] sm:text-[42px] md:text-[46px] leading-[1.02] tracking-[0.22em] pl-[0.22em] uppercase temple-gold-sheen-text"
            >
              PRASHAD
            </motion.span>
          </h1>

          {/* 1.8s: Ornamental diamond divider drawing outward from center */}
          <motion.div
            aria-hidden="true"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0 }
            }
            animate={
              isArrived
                ? { opacity: 1, scaleX: 1 }
                : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scaleX: 0 }
            }
            transition={{
              delay: isArrived && !prefersReducedMotion ? 1.8 : 0,
              duration: prefersReducedMotion ? 0.2 : 0.65,
              ease: LUXURY_EASE,
            }}
            className="flex items-center gap-3 my-2 sm:my-2.5 origin-center"
          >
            <span className="w-10 sm:w-14 h-px bg-gradient-to-r from-transparent via-[#9A6826] to-[#7A4F25]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#9E6A22] ring-1 ring-[#C6923A]/60" />
            <span className="w-10 sm:w-14 h-px bg-gradient-to-l from-transparent via-[#9A6826] to-[#7A4F25]" />
          </motion.div>

          {/* 1.95s: 24TH – 27TH DECEMBER, 2026 • SINDAGI fading up cleanly below */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={
              isArrived ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
            }
            transition={{
              delay: isArrived && !prefersReducedMotion ? 1.95 : 0,
              duration: prefersReducedMotion ? 0.25 : 0.65,
              ease: LUXURY_EASE,
            }}
            className="font-display font-semibold text-[12px] sm:text-[15.5px] leading-snug tracking-[0.15em] text-[#4A2E1B] temple-small-caps temple-subtle-parchment-shadow tabular-nums"
          >
            24TH – 27TH DECEMBER, 2026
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
