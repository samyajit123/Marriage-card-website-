import { motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { WEDDING_IMAGES } from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { extractHollowArchPng, extractWhiteBgPng } from '../utils/hollowArchPng';
import {
  PALACE_FACADE_CUTOUT_OPTIONS,
  SANDSTONE_PILLAR_CUTOUT_OPTIONS,
} from '../utils/preloadAssets';

export type EntrancePhase = 'closed' | 'flying' | 'arrived';

interface PalaceDoorEntranceProps {
  phase: EntrancePhase;
  onStartFlyThrough: () => void;
  onArrived: () => void;
  onDoorAssetsReady?: () => void;
  frameRef?: React.Ref<HTMLElement>;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const GLIDE_EASE: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

// 5 thickened sandstone masonry arch pairs spaced every 400px (-200px to -1800px).
// Rescaled smoothly across the 1.6s 3D corridor glide (0.45s -> 2.05s).
const CORRIDOR_ARCHES = [
  {
    id: 1,
    zFrontClass: 'corridor-arch-z-1',
    zBackClass: 'corridor-arch-z-1-back',
    frontBrightness: 'brightness-[0.95]',
    backBrightness: 'brightness-[0.81]',
    fadeDelay: 0.78,
    fadeDuration: 0.22,
  },
  {
    id: 2,
    zFrontClass: 'corridor-arch-z-2',
    zBackClass: 'corridor-arch-z-2-back',
    frontBrightness: 'brightness-[0.90]',
    backBrightness: 'brightness-[0.76]',
    fadeDelay: 1.02,
    fadeDuration: 0.24,
  },
  {
    id: 3,
    zFrontClass: 'corridor-arch-z-3',
    zBackClass: 'corridor-arch-z-3-back',
    frontBrightness: 'brightness-[0.85]',
    backBrightness: 'brightness-[0.72]',
    fadeDelay: 1.28,
    fadeDuration: 0.26,
  },
  {
    id: 4,
    zFrontClass: 'corridor-arch-z-4',
    zBackClass: 'corridor-arch-z-4-back',
    frontBrightness: 'brightness-[0.80]',
    backBrightness: 'brightness-[0.68]',
    fadeDelay: 1.54,
    fadeDuration: 0.28,
  },
  {
    id: 5,
    zFrontClass: 'corridor-arch-z-5',
    zBackClass: 'corridor-arch-z-5-back',
    frontBrightness: 'brightness-[0.75]',
    backBrightness: 'brightness-[0.64]',
    fadeDelay: 1.8,
    fadeDuration: 0.3,
  },
] as const;

// 6 symmetrical antique-brass temple bells curving smoothly along the upper scalloped palace arch (0.6s -> 1.5s)
const ARCH_TEMPLE_BELLS = [
  {
    id: 'left-outer',
    positionClass: 'left-[13%]',
    chainHeightClass: 'h-[58px] sm:h-[66px]',
    bellSizeClass: 'w-[17px] h-[21px] sm:w-[19px] sm:h-[23px]',
    dropDelay: 0.6,
    dropDuration: 0.72,
    swayClass: 'animate-hero-bell-left',
  },
  {
    id: 'left-mid',
    positionClass: 'left-[24.5%]',
    chainHeightClass: 'h-[38px] sm:h-[44px]',
    bellSizeClass: 'w-[15px] h-[19px] sm:w-[17px] sm:h-[21px]',
    dropDelay: 0.72,
    dropDuration: 0.68,
    swayClass: 'animate-hero-bell-left-offset',
  },
  {
    id: 'left-inner',
    positionClass: 'left-[36.5%]',
    chainHeightClass: 'h-[24px] sm:h-[28px]',
    bellSizeClass: 'w-[14px] h-[17px] sm:w-[15px] sm:h-[19px]',
    dropDelay: 0.82,
    dropDuration: 0.66,
    swayClass: 'animate-hero-bell-left-inner',
  },
  {
    id: 'right-inner',
    positionClass: 'right-[36.5%]',
    chainHeightClass: 'h-[24px] sm:h-[28px]',
    bellSizeClass: 'w-[14px] h-[17px] sm:w-[15px] sm:h-[19px]',
    dropDelay: 0.84,
    dropDuration: 0.66,
    swayClass: 'animate-hero-bell-right-inner',
  },
  {
    id: 'right-mid',
    positionClass: 'right-[24.5%]',
    chainHeightClass: 'h-[38px] sm:h-[44px]',
    bellSizeClass: 'w-[15px] h-[19px] sm:w-[17px] sm:h-[21px]',
    dropDelay: 0.74,
    dropDuration: 0.68,
    swayClass: 'animate-hero-bell-right-offset',
  },
  {
    id: 'right-outer',
    positionClass: 'right-[13%]',
    chainHeightClass: 'h-[58px] sm:h-[66px]',
    bellSizeClass: 'w-[17px] h-[21px] sm:w-[19px] sm:h-[23px]',
    dropDelay: 0.62,
    dropDuration: 0.72,
    swayClass: 'animate-hero-bell-right',
  },
] as const;

const GANESHA_SHLOKA_LINES = [
  { text: '|| ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ||', delay: 1.3 },
  { text: 'ವಕ್ರತುಂಡ ಮಹಾಕಾಯ ಸೂರ್ಯಕೋಟಿ ಸಮಪ್ರಭ |', delay: 1.54 },
  { text: 'ನಿರ್ವಿಘ್ನಂ ಕುರು ಮೇ ದೇವ ಸರ್ವಕಾರ್ಯೇಷು ಸರ್ವದಾ ||', delay: 1.78 },
] as const;

// 5 soft pink rose petals drifting across the upper royal archway (pure CSS GPU transform + opacity)
const ARCH_ROSE_PETALS = [
  { id: 1, top: '12%', width: 10, height: 6.5, dir: 'lr', dur: '13.5s', delay: '-2.2s' },
  { id: 2, top: '19%', width: 8.5, height: 5.5, dir: 'rl', dur: '15.2s', delay: '-6.8s' },
  { id: 3, top: '27%', width: 11, height: 7, dir: 'lr', dur: '14.4s', delay: '-9.1s' },
  { id: 4, top: '33%', width: 9, height: 5.8, dir: 'rl', dur: '16.0s', delay: '-4.5s' },
  { id: 5, top: '39%', width: 9.5, height: 6.2, dir: 'lr', dur: '15.0s', delay: '-11.6s' },
] as const;

function DescendingArchBells({
  visible,
  prefersReducedMotion,
}: {
  visible: boolean;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[28%] overflow-visible"
    >
      {ARCH_TEMPLE_BELLS.map((bell) => (
        <motion.div
          key={bell.id}
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -28 }
          }
          animate={
            visible
              ? { opacity: 1, y: 0 }
              : prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -28 }
          }
          transition={{
            delay: visible && !prefersReducedMotion ? bell.dropDelay : 0,
            duration: prefersReducedMotion ? 0.25 : bell.dropDuration,
            ease: LUXURY_EASE,
          }}
          className={`absolute top-0 ${bell.positionClass} gpu-layer`}
        >
          <div
            className={`flex flex-col items-center origin-top gpu-layer ${
              visible && !prefersReducedMotion ? bell.swayClass : ''
            }`}
          >
            {/* Slender antique-gold beaded temple chain */}
            <svg
              viewBox="0 0 10 90"
              fill="none"
              preserveAspectRatio="none"
              className={`w-[5.5px] ${bell.chainHeightClass} drop-shadow-[0_1px_2px_rgba(88,52,18,0.28)]`}
            >
              <line
                x1="5"
                y1="0"
                x2="5"
                y2="88"
                stroke="#B8832E"
                strokeWidth="1.2"
              />
              {[12, 26, 40, 54, 68, 82].map((cy) => (
                <circle
                  key={cy}
                  cx="5"
                  cy={cy}
                  r="1.4"
                  fill="#E8C26A"
                  stroke="#8C5916"
                  strokeWidth="0.55"
                />
              ))}
            </svg>

            {/* Finely sculpted antique-brass temple bell */}
            <svg
              viewBox="0 0 32 38"
              fill="none"
              className={`${bell.bellSizeClass} -mt-[2px] drop-shadow-[0_3px_4px_rgba(78,46,16,0.34)]`}
            >
              <defs>
                <linearGradient
                  id={`archBrassBell-${bell.id}`}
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
                fill={`url(#archBrassBell-${bell.id})`}
              />
              <path
                d="M11.5 8.5 C9.2 11.5 8.2 18.5 5.6 24.5 C4.5 26.8 3.2 28.2 2.4 29.2 C6.5 31.2 25.5 31.2 29.6 29.2 C28.8 28.2 27.5 26.8 26.4 24.5 C23.8 18.5 22.8 11.5 20.5 8.5 C18.5 7.2 13.5 7.2 11.5 8.5 Z"
                fill={`url(#archBrassBell-${bell.id})`}
                stroke="#7A4B12"
                strokeWidth="0.9"
              />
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
              <circle
                cx="16"
                cy="33.2"
                r="2.3"
                fill="#C48A2C"
                stroke="#6E4110"
                strokeWidth="0.8"
              />
            </svg>
          </div>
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
    <motion.div
      initial={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }
      }
      animate={
        visible
          ? { opacity: 1, scale: 1 }
          : prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.85 }
      }
      transition={{
        delay: visible && !prefersReducedMotion ? 0.4 : 0,
        duration: prefersReducedMotion ? 0.25 : 1.0,
        ease: LUXURY_EASE,
      }}
      className="relative flex items-center justify-center w-[48px] h-[48px] sm:w-[58px] sm:h-[58px] mb-0.5 sm:mb-1 shrink-0 gpu-layer"
    >
      {/* Soft warm golden sun-aura pulsing gently behind the Ganesha mandala */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 rounded-full ganesha-sun-aura gpu-layer transition-opacity duration-500 ${
          visible
            ? prefersReducedMotion
              ? 'opacity-55'
              : 'opacity-90 animate-hero-sun-aura'
            : 'opacity-0'
        }`}
      />

      {/* Circular lotus-filigree mandala halo rotating serenely (360deg over 32s linear loop) */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full animate-mandala-spin gpu-layer"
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

        <circle
          cx="60"
          cy="60"
          r="55.5"
          stroke="url(#ganeshaMandalaGold)"
          strokeWidth="0.9"
          strokeDasharray="1.8 3.2"
          opacity="0.88"
        />
        <circle
          cx="60"
          cy="60"
          r="50.5"
          stroke="url(#ganeshaMandalaGold)"
          strokeWidth="1.1"
          opacity="0.94"
        />
        <circle
          cx="60"
          cy="60"
          r="35.5"
          stroke="url(#ganeshaMandalaGold)"
          strokeWidth="0.85"
          opacity="0.75"
        />

        {petalAngles.map((angle) => (
          <g key={angle} transform={`rotate(${angle} 60 60)`}>
            <path
              d="M60 9.5 C63 14.5 64 19.5 60 24 C56 19.5 57 14.5 60 9.5 Z"
              stroke="url(#ganeshaMandalaGold)"
              strokeWidth="0.95"
              fill="rgba(232, 190, 102, 0.16)"
            />
            <circle cx="60" cy="6.2" r="1.15" fill="#B67E26" opacity="0.92" />
          </g>
        ))}
      </svg>

      {/* Finely detailed antique-gold line-art Lord Ganesha emblem */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        role="img"
        aria-label="Auspicious antique-gold line-art emblem of Lord Ganesha"
        className="relative z-10 w-[56%] h-[56%] drop-shadow-[0_1px_3px_rgba(245,235,214,0.9)]"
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
        <path
          d="M42 23 C45 19.5 55 19.5 58 23"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M38 28.5 C43 24.5 57 24.5 62 28.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M35 34.5 C42 30.5 58 30.5 65 34.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Sacred vermilion tilak */}
        <path
          d="M50 35.5 L50 40.5"
          stroke="#9E3B1E"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="50" cy="43.5" r="1.25" fill="#9E3B1E" />

        {/* Graceful left & right fanned elephant ears */}
        <path
          d="M35 39 C22 36 16 45 20 55 C23 62 31 62 36 57"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M31 44 C24 44 22 50 25 54"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.82"
        />
        <path
          d="M65 39 C78 36 84 45 80 55 C77 62 69 62 64 57"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M69 44 C76 44 78 50 75 54"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.82"
        />

        {/* Serene arched brows */}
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

        {/* Iconic curved trunk */}
        <path
          d="M46 47 C48.5 54 49 62 45 68 C41.5 73 35 73 33.5 68.5 C32.5 65.5 35.5 63 38 64.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M54 47 C56 54 55.5 63.5 50.5 70 C45.5 76.5 35.5 77 31 71.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.7"
          strokeLinecap="round"
          opacity="0.85"
        />

        {/* Delicate tusk & lotus seat arc */}
        <path
          d="M57 54.5 C60.5 56 62 59 60.5 61.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M31 82 C39 76.5 61 76.5 69 82"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M37 86.5 C44 82.5 56 82.5 63 86.5"
          stroke="url(#ganeshaInkGold)"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="50" cy="90" r="1.6" fill="url(#ganeshaInkGold)" />
      </svg>
    </motion.div>
  );
}

function JewelHummingbird({
  id,
  flipped = false,
}: {
  id: string;
  flipped?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 46"
      fill="none"
      aria-hidden="true"
      className={`w-full h-full drop-shadow-[0_2px_4px_rgba(48,30,16,0.22)] ${
        flipped ? '-scale-x-100' : ''
      }`}
    >
      <defs>
        <linearGradient id={`hbEmerald-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B7A62" />
          <stop offset="52%" stopColor="#2A9D8F" />
          <stop offset="100%" stopColor="#134E4A" />
        </linearGradient>
        <linearGradient id={`hbRuby-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E15A64" />
          <stop offset="60%" stopColor="#A8293A" />
          <stop offset="100%" stopColor="#6E1624" />
        </linearGradient>
        <linearGradient id={`hbWing-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38B2A6" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#1E6B7B" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#143D52" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Rear translucent fluttering wing */}
      <g className="animate-hero-hummingbird-wing">
        <path
          d="M28 21 C20 9 11 5 6 7 C10 14 17 20 25 24 Z"
          fill={`url(#hbWing-${id})`}
          opacity="0.72"
        />
      </g>

      {/* Forked iridescent tail feathers */}
      <path
        d="M20 28 C13 33 7 37 4 42 C10 40 16 37 22 32 Z"
        fill="#154D5E"
      />
      <path
        d="M22 30 C16 36 12 40 10 44 C15 41 21 37 25 32 Z"
        fill="#237A7E"
      />

      {/* Emerald body & warm golden-cream belly */}
      <path
        d="M20 28 C25 22 34 19 42 20 C45 20.5 47 22 46 25 C43 31 33 34 22 32 Z"
        fill={`url(#hbEmerald-${id})`}
      />
      <path
        d="M26 30 C32 32 39 30 43 26 C38 28 32 28.5 26 30 Z"
        fill="#E8C98F"
        opacity="0.75"
      />

      {/* Jewel ruby throat gorget */}
      <path
        d="M39 22 C43 22 46 23.5 45 26.5 C42.5 28 39.5 27.5 38 25.5 Z"
        fill={`url(#hbRuby-${id})`}
      />

      {/* Head, bright eye & slender curved nectar beak */}
      <circle cx="43.5" cy="20.5" r="4.2" fill={`url(#hbEmerald-${id})`} />
      <circle cx="44.8" cy="19.8" r="0.95" fill="#1C120C" />
      <circle cx="45.1" cy="19.5" r="0.32" fill="#FFF8E8" />
      <path
        d="M47.3 20.2 C52.5 20.6 57.5 22.2 61.5 24.4 C57.2 23.2 52.2 22.1 47.2 21.8 Z"
        fill="#3B2416"
      />

      {/* Foreground fluttering iridescent wing */}
      <g className="animate-hero-hummingbird-wing">
        <path
          d="M31 23 C25 11 16 4 10 4 C13 12 20 19 28 25 Z"
          fill={`url(#hbWing-${id})`}
        />
      </g>
    </svg>
  );
}

function ArchwayAmbientFlora({
  visible,
  prefersReducedMotion,
}: {
  visible: boolean;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-15 overflow-hidden transition-opacity duration-700 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* 5 soft pink rose petals drifting gently across the upper archway */}
      {!prefersReducedMotion &&
        ARCH_ROSE_PETALS.map((petal) => {
          const petalStyle = {
            top: petal.top,
            left: '0%',
            width: `${petal.width}px`,
            height: `${petal.height}px`,
            '--petal-dur': petal.dur,
            '--petal-delay': petal.delay,
          } as CSSProperties;

          return (
            <span
              key={petal.id}
              style={petalStyle}
              className={`hero-petal-el hero-petal-rose ${
                petal.dir === 'lr'
                  ? 'animate-hero-petal-lr'
                  : 'animate-hero-petal-rl'
              }`}
            />
          );
        })}

      {/* 2 small jewel-toned hummingbirds hovering gracefully near the upper climbing roses */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={visible ? { opacity: 0.94, x: 0 } : { opacity: 0, x: -16 }}
        transition={{
          delay: visible && !prefersReducedMotion ? 0.9 : 0,
          duration: prefersReducedMotion ? 0.25 : 0.9,
          ease: LUXURY_EASE,
        }}
        className="absolute top-[19%] left-[7%] sm:left-[12%] w-[36px] h-[26px] sm:w-[46px] sm:h-[34px] gpu-layer"
      >
        <div
          className={`w-full h-full gpu-layer ${
            visible && !prefersReducedMotion
              ? 'animate-hero-hummingbird-left'
              : ''
          }`}
        >
          <JewelHummingbird id="left" />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 16 }}
        animate={visible ? { opacity: 0.94, x: 0 } : { opacity: 0, x: 16 }}
        transition={{
          delay: visible && !prefersReducedMotion ? 1.05 : 0,
          duration: prefersReducedMotion ? 0.25 : 0.9,
          ease: LUXURY_EASE,
        }}
        className="absolute top-[25%] right-[7%] sm:right-[12%] w-[34px] h-[25px] sm:w-[44px] sm:h-[32px] gpu-layer"
      >
        <div
          className={`w-full h-full gpu-layer ${
            visible && !prefersReducedMotion
              ? 'animate-hero-hummingbird-right'
              : ''
          }`}
        >
          <JewelHummingbird id="right" flipped />
        </div>
      </motion.div>
    </div>
  );
}

export function PalaceDoorEntrance({
  phase,
  onStartFlyThrough,
  onArrived,
  onDoorAssetsReady,
  frameRef,
}: PalaceDoorEntranceProps) {
  const prefersReducedMotion = useReducedMotion();
  const { ref: mergedFrameRef, isVisible: isHeroVisible } =
    useInViewVisible<HTMLElement>(frameRef, 0.15, true);
  const [hollowArchUrl, setHollowArchUrl] = useState<string | null>(null);
  const [hollowPalaceUrl, setHollowPalaceUrl] = useState<string | null>(null);
  const [elephantsPondUrl, setElephantsPondUrl] = useState<string | null>(null);

  const facadeImgRef = useRef<HTMLImageElement | null>(null);
  const leftDoorImgRef = useRef<HTMLImageElement | null>(null);
  const rightDoorImgRef = useRef<HTMLImageElement | null>(null);
  const doorReadyNotifiedRef = useRef(false);
  const onDoorAssetsReadyRef = useRef(onDoorAssetsReady);

  useEffect(() => {
    onDoorAssetsReadyRef.current = onDoorAssetsReady;
  }, [onDoorAssetsReady]);

  // Verify the live DOM <img> elements for the Peacock Archway, Left Door, and Right Door
  // are 100% loaded (complete && naturalWidth > 0) and GPU-decoded before fading out the preloader.
  const verifyDoorImagesDecoded = useCallback(() => {
    if (doorReadyNotifiedRef.current) return;

    const images = [
      facadeImgRef.current,
      leftDoorImgRef.current,
      rightDoorImgRef.current,
    ];
    if (images.some((img) => !img || !img.complete || img.naturalWidth === 0)) {
      return;
    }

    const readyImgs = images as HTMLImageElement[];
    void Promise.all(
      readyImgs.map((img) =>
        typeof img.decode === 'function'
          ? img.decode().catch(() => {})
          : Promise.resolve()
      )
    ).then(() => {
      if (doorReadyNotifiedRef.current) return;
      doorReadyNotifiedRef.current = true;
      window.requestAnimationFrame(() => {
        onDoorAssetsReadyRef.current?.();
      });
    });
  }, []);

  // Re-check immediately on mount for cached images that finish before React attaches onLoad
  useEffect(() => {
    verifyDoorImagesDecoded();
  }, [verifyDoorImagesDecoded]);

  // Extract true alpha-transparent hollow center PNGs & elephants foreground cutout once on mount
  useEffect(() => {
    let active = true;

    void extractHollowArchPng(
      WEDDING_IMAGES.sandstoneArch,
      SANDSTONE_PILLAR_CUTOUT_OPTIONS
    ).then((url) => {
      if (active) setHollowArchUrl(url);
    });

    void extractHollowArchPng(
      WEDDING_IMAGES.palaceFacade,
      PALACE_FACADE_CUTOUT_OPTIONS
    ).then((url) => {
      if (active) setHollowPalaceUrl(url);
    });

    // Clear the pure-white upper backdrop and pale off-white sky behind the ceremonial elephants & bridge arch
    // while keeping warm sandstone bridge tones and blooming pink lotuses 100% opaque.
    void extractWhiteBgPng(
      WEDDING_IMAGES.heroElephantsLotus,
      44,
      true,
      222,
      22
    ).then((url) => {
      if (active) setElephantsPondUrl(url);
    });

    return () => {
      active = false;
    };
  }, []);

  // Unmount Door + #corridor-track cleanly at 2.18s right as the 1.6s 3D pillar glide parts into the Hero
  useEffect(() => {
    if (phase !== 'flying') return;

    if (prefersReducedMotion) {
      const t = window.setTimeout(() => onArrived(), 450);
      return () => window.clearTimeout(t);
    }

    const arriveTimer = window.setTimeout(() => {
      onArrived();
    }, 2180);

    return () => {
      window.clearTimeout(arriveTimer);
    };
  }, [phase, prefersReducedMotion, onArrived]);

  const isArrived = phase === 'arrived';
  const showEntranceOverlays = phase !== 'arrived';

  const handleTapDoors = () => {
    if (phase !== 'closed') return;
    onStartFlyThrough();
  };

  return (
    <section
      ref={mergedFrameRef}
      aria-label="Palace entrance and Royal Archway wedding invitation hero"
      className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden select-none snap-start pb-[env(safe-area-inset-bottom)] ${
        !isHeroVisible ? 'section-anim-paused' : ''
      }`}
    >
      {/* =====================================================================
          LAYER 1 (ROYAL PALACE ARCHWAY HERO — Z-INDEX 0)
          Full-bleed warm antique-parchment (#F5EBD6) Indian palace archway with
          top sandstone chhatri dome panning smoothly upward (translate3d 0 -> -14%
          over 1.4s), blooming pink & peach climbing roses, 6 arched brass bells,
          Lord Ganesha mandala crest, Kannada shloka, flowing "Pooja & Prashad"
          calligraphy ink-wipe, 2 jewel hummingbirds, 5 drifting rose petals,
          and two ceremonial welcome elephants on a stone bridge above a lotus pond.
      ===================================================================== */}
      <div className="absolute inset-0 z-0 h-full w-full overflow-hidden bg-[#F5EBD6]">
        {/* 0.0s -> 1.4s: Royal Palace Archway & Chhatri Dome panning smoothly upward into frame */}
        <motion.div
          initial={prefersReducedMotion ? { y: '-14%' } : { y: '0%' }}
          animate={
            isArrived
              ? { y: '-14%' }
              : prefersReducedMotion
              ? { y: '-14%' }
              : { y: '0%' }
          }
          transition={{
            duration: prefersReducedMotion ? 0.25 : 1.4,
            ease: LUXURY_EASE,
          }}
          className="pointer-events-none absolute -left-[2%] top-0 w-[104%] h-[118%] gpu-layer"
        >
          <img
            src={WEDDING_IMAGES.heroRoyalArchway}
            alt="Ornate carved sandstone Indian palace archway with domed chhatri and climbing pink and peach garden roses on warm antique parchment"
            referrerPolicy="no-referrer"
            decoding="async"
            className="w-full h-full object-cover object-top border-0 outline-none gpu-layer"
          />
        </motion.div>

        {/* Bottom foreground: Symmetrical ceremonial welcome elephants on stone bridge above blooming pink lotus pond */}
        <motion.div
          initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: 16, opacity: 0.92 }}
          animate={
            isArrived
              ? { y: 0, opacity: 1 }
              : prefersReducedMotion
              ? { y: 0, opacity: 1 }
              : { y: 16, opacity: 0.92 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.25 : 1.35,
            ease: LUXURY_EASE,
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[27%] flex items-end justify-center gpu-layer"
        >
          <div className="relative w-full h-full flex items-end justify-center">
            <img
              src={elephantsPondUrl ?? WEDDING_IMAGES.heroElephantsLotus}
              alt="Two caparisoned royal ceremonial elephants facing each other with trunks raised in welcome on a carved stone palace bridge over a blooming pink lotus pond"
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-contain object-bottom border-0 outline-none gpu-layer"
            />

            {/* Gentle water ripples shimmering across the lotus pond surface */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] overflow-hidden"
              >
                <span
                  style={{ '--ripple-dur': '4.2s', '--ripple-delay': '0s' } as CSSProperties}
                  className="lotus-water-ripple absolute left-[50%] bottom-[22%] w-[48%] h-[5px] rounded-full"
                />
                <span
                  style={{ '--ripple-dur': '5.1s', '--ripple-delay': '-1.6s' } as CSSProperties}
                  className="lotus-water-ripple absolute left-[34%] bottom-[12%] w-[32%] h-[4px] rounded-full"
                />
                <span
                  style={{ '--ripple-dur': '4.7s', '--ripple-delay': '-2.8s' } as CSSProperties}
                  className="lotus-water-ripple absolute left-[68%] bottom-[15%] w-[30%] h-[4px] rounded-full"
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* Subtle warm parchment mist along the very bottom edge blending cleanly into Section 2 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-15 h-[22px] hero-parchment-bottom-mist"
        />

        {/* 2 small jewel-toned hummingbirds + 5 drifting pink rose petals across the upper archway */}
        <ArchwayAmbientFlora
          visible={isArrived}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* 0.6s -> 1.5s: 6 Descending & Swaying Brass Temple Bells curved along the upper scalloped arch */}
        <DescendingArchBells
          visible={isArrived}
          prefersReducedMotion={prefersReducedMotion}
        />

        {/* Centered Archway Typography & Ganesha Mandala Choreography (open cream parchment zone safely below arch cusp & above elephants) */}
        <div
          aria-hidden={!isArrived}
          className={`absolute inset-x-0 top-[39%] bottom-[22%] pt-2 z-20 mx-auto flex flex-col items-center justify-center text-center px-3 overflow-visible ${
            phase === 'closed' ? 'opacity-0 invisible pointer-events-none' : ''
          }`}
        >
          {/* 0.4s -> 1.4s: Golden Lord Ganesha Mandala Crest (30s serene outer filigree rotation) */}
          <GaneshaMandalaCrest
            visible={isArrived}
            prefersReducedMotion={prefersReducedMotion}
          />

          {/* 1.3s -> 2.2s: Kannada Ganesha Shloka constrained inside left/right carved pillars */}
          <div
            lang="kn"
            className="w-full max-w-[74%] mx-auto text-center flex flex-col items-center gap-0 font-kannada text-[10px] sm:text-[10.5px] leading-[1.45] tracking-[0.01em] text-[#6E4720] font-medium"
          >
            {GANESHA_SHLOKA_LINES.map((line, index) => (
              <motion.p
                key={index}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                }
                animate={
                  isArrived
                    ? { opacity: 1, y: 0 }
                    : prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6 }
                }
                transition={{
                  delay:
                    isArrived && !prefersReducedMotion ? line.delay : 0,
                  duration: prefersReducedMotion ? 0.2 : 0.44,
                  ease: LUXURY_EASE,
                }}
                className="gpu-layer"
              >
                {line.text}
              </motion.p>
            ))}
          </div>

          {/* 2.1s: Tracked uppercase header — WEDDING INVITATION (#8A5A2B) */}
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
              delay: isArrived && !prefersReducedMotion ? 2.1 : 0,
              duration: prefersReducedMotion ? 0.25 : 0.48,
              ease: LUXURY_EASE,
            }}
            className="mt-1 font-royal text-[9.5px] sm:text-[10px] tracking-[0.26em] pl-[0.26em] uppercase text-[#8A5A2B] font-semibold gpu-layer"
          >
            WEDDING INVITATION
          </motion.p>

          {/* 2.3s -> 3.4s: Flowing romantic calligraphy script L->R ink-wipe reveal with clean vertical separation */}
          <h1
            aria-label="Pooja and Prashad"
            className="mt-1 flex flex-col items-center justify-center gap-1.5 overflow-visible"
          >
            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              animate={
                isArrived
                  ? { opacity: 1, clipPath: 'inset(-30% -5% -20% 0)' }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 2.3 : 0,
                duration: prefersReducedMotion ? 0.25 : 0.54,
                ease: LUXURY_EASE,
              }}
              className={`block pt-1 pb-1 px-3 overflow-visible font-script text-[33px] sm:text-[37px] leading-[1.12] drop-shadow-[0_1px_1px_rgba(245,235,214,0.85)] gpu-layer ${
                prefersReducedMotion ? 'text-[#9E3B1E]' : 'hero-script-gold-shimmer'
              }`}
            >
              Pooja
            </motion.span>

            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              animate={
                isArrived
                  ? { opacity: 1, clipPath: 'inset(-30% -5% -20% 0)' }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 2.66 : 0,
                duration: prefersReducedMotion ? 0.2 : 0.34,
                ease: LUXURY_EASE,
              }}
              className={`block px-3 my-0.5 overflow-visible font-script text-[20px] sm:text-[22px] leading-none gpu-layer ${
                prefersReducedMotion ? 'text-[#A86524]' : 'temple-gold-ampersand-text'
              }`}
            >
              &amp;
            </motion.span>

            <motion.span
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              animate={
                isArrived
                  ? { opacity: 1, clipPath: 'inset(-30% -5% -20% 0)' }
                  : prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(-30% 100% -20% 0)' }
              }
              transition={{
                delay: isArrived && !prefersReducedMotion ? 2.82 : 0,
                duration: prefersReducedMotion ? 0.25 : 0.56,
                ease: LUXURY_EASE,
              }}
              className={`block pt-1 pb-0.5 px-3 overflow-visible font-script text-[33px] sm:text-[37px] leading-[1.12] drop-shadow-[0_1px_1px_rgba(245,235,214,0.85)] gpu-layer ${
                prefersReducedMotion ? 'text-[#9E3B1E]' : 'hero-script-gold-shimmer'
              }`}
            >
              Prashad
            </motion.span>
          </h1>

          {/* 3.05s: Subtle antique-gold ornamental divider */}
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
              delay: isArrived && !prefersReducedMotion ? 3.06 : 0,
              duration: prefersReducedMotion ? 0.2 : 0.42,
              ease: LUXURY_EASE,
            }}
            className="flex items-center gap-2.5 my-0.5 origin-center gpu-layer"
          >
            <span className="w-8 sm:w-9 h-px bg-gradient-to-r from-transparent via-[#B47E30] to-[#8A5A2B]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B47E30] ring-1 ring-[#C89336]/55" />
            <span className="w-8 sm:w-9 h-px bg-gradient-to-l from-transparent via-[#B47E30] to-[#8A5A2B]" />
          </motion.div>

          {/* 3.15s -> 3.5s: Narrow centered date & location line kept safely away from side pillar roses */}
          <motion.p
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={
              isArrived
                ? { opacity: 1, y: 0 }
                : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6 }
            }
            transition={{
              delay: isArrived && !prefersReducedMotion ? 3.14 : 0,
              duration: prefersReducedMotion ? 0.2 : 0.36,
              ease: LUXURY_EASE,
            }}
            className="max-w-[66%] mx-auto text-center font-display font-semibold text-[8.5px] sm:text-[9px] leading-snug tracking-[0.14em] text-[#5C3A1E] uppercase whitespace-nowrap tabular-nums gpu-layer"
          >
            27TH DECEMBER 2026
            <span aria-hidden="true" className="mx-1 text-[#9A6826]">
              •
            </span>
            SINDAGI
          </motion.p>
        </div>
      </div>

      {/* =====================================================================
          LAYER 2 (TRUE FULL-VIEWPORT CSS 3D SANDSTONE CORRIDOR — Z-INDEX 10)
          Mounted strictly when flying begins so mobile browsers never create
          competing 3D preserve-3d planes behind the closed Peacock Doors.
      ===================================================================== */}
      {phase === 'flying' && (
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
              delay: phase === 'flying' && !prefersReducedMotion ? 0.45 : 0,
              duration: prefersReducedMotion ? 0.35 : 1.6,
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
                  delay: phase === 'flying' && !prefersReducedMotion ? 1.88 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.28,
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
                  delay: phase === 'flying' && !prefersReducedMotion ? 1.88 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.28,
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
                  delay: phase === 'flying' && !prefersReducedMotion ? 1.88 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.28,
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
                  delay: phase === 'flying' && !prefersReducedMotion ? 1.82 : 0,
                  duration: prefersReducedMotion ? 0.25 : 0.32,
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
                    className="relative w-full h-full corridor-arch-mask gpu-layer"
                  >
                    <img
                      src={hollowArchUrl ?? WEDDING_IMAGES.sandstoneArch}
                      alt=""
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className={`absolute left-0 -top-[2%] w-full h-[106%] max-w-none object-fill border-0 outline-none gpu-layer ${arch.backBrightness} ${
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
                    className="relative w-full h-full corridor-arch-mask gpu-layer"
                  >
                    <img
                      src={hollowArchUrl ?? WEDDING_IMAGES.sandstoneArch}
                      alt=""
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className={`absolute left-0 -top-[2%] w-full h-[106%] max-w-none object-fill border-0 outline-none gpu-layer ${arch.frontBrightness} ${
                        hollowArchUrl ? '' : 'mix-blend-multiply'
                      }`}
                    />
                  </motion.div>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Warm golden sunbeams pouring and parting through the pillars into the Royal Archway Hero */}
          <motion.div
            initial={{ opacity: 0, scale: 0.72 }}
            animate={
              phase === 'flying'
                ? { opacity: [0, 0.78, 0], scale: [0.72, 1.38, 1.75] }
                : { opacity: 0, scale: 0.72 }
            }
            transition={{
              delay: phase === 'flying' && !prefersReducedMotion ? 0.45 : 0,
              duration: prefersReducedMotion ? 0.3 : 1.65,
              ease: LUXURY_EASE,
            }}
            className="pointer-events-none absolute inset-0 corridor-sunbeams gpu-layer"
          />

          {/* Subtle warm interior depth vignette fading out smoothly as the camera clears Arch 5 */}
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: phase === 'flying' ? 0 : 0.85 }}
            transition={{
              delay: phase === 'flying' && !prefersReducedMotion ? 1.6 : 0,
              duration: prefersReducedMotion ? 0.25 : 0.55,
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
          initial={false}
          animate={
            phase === 'flying'
              ? {
                  scale: prefersReducedMotion ? 1.08 : 2.6,
                  opacity: 0,
                }
              : undefined
          }
          transition={{
            delay: phase === 'flying' && !prefersReducedMotion ? 0.52 : 0,
            duration: prefersReducedMotion ? 0.3 : 0.62,
            ease: GLIDE_EASE,
          }}
          style={
            phase === 'closed'
              ? {
                  opacity: 1,
                  visibility: 'visible',
                  transform: 'translate3d(0, 0, 0)',
                }
              : undefined
          }
          className={`absolute inset-0 z-30 isolate flex items-center justify-center origin-center opacity-100 visible ${
            phase === 'flying' ? 'pointer-events-none gpu-layer' : ''
          }`}
        >
          {/* Full-card peacock-and-lotus palace entrance stage */}
          <div
            className={`relative w-full h-full overflow-hidden ${
              phase === 'closed' ? 'bg-[#F5EBD6]' : ''
            }`}
          >
            {/* Peacock-feather arch & pink lotus side panels (z-10; flat opacity:1 when closed, hollow cutout when flying) */}
            <img
              ref={facadeImgRef}
              src={
                phase === 'flying' && hollowPalaceUrl
                  ? hollowPalaceUrl
                  : WEDDING_IMAGES.palaceFacade
              }
              alt="Ornate hand-painted Indian palace entrance with peacock-feather arch and pink lotus side panels"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              onLoad={verifyDoorImagesDecoded}
              className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none z-10 block opacity-100 visible"
              style={{ transform: 'translate3d(0, 0, 0)' }}
            />

            {/* Arched Doorway Opening Recess + Carved Double Wooden Doors (z-10; 3D perspective & rotateY activate ONLY on tap) */}
            <div className="absolute left-[26.2%] right-[26.2%] top-[37.4%] bottom-[12.6%] z-10 overflow-visible">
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
                aria-label="Tap the palace doors to open Pooja and Prashad's wedding invitation"
                className={`relative w-full h-full flex cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded-t-[16%] ${
                  phase === 'flying'
                    ? '[perspective:1400px] [transform-style:preserve-3d]'
                    : ''
                }`}
              >
                {/* Left Carved Wooden Door Leaf (flat translate3d(0,0,0) while closed; 3D rotateY activates only on tap) */}
                <motion.div
                  initial={false}
                  animate={
                    phase === 'flying'
                      ? { rotateY: prefersReducedMotion ? -20 : -112 }
                      : undefined
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.3 : 1.1,
                    ease: LUXURY_EASE,
                  }}
                  style={
                    phase === 'closed'
                      ? {
                          opacity: 1,
                          visibility: 'visible',
                          transform: 'translate3d(0, 0, 0)',
                        }
                      : undefined
                  }
                  className={`relative w-1/2 h-full origin-left overflow-hidden rounded-tl-[16%] bg-[#4B2C1B] shadow-[inset_-3px_0_10px_rgba(20,10,5,0.52)] opacity-100 visible ${
                    phase === 'flying' ? 'gpu-layer [transform-style:preserve-3d]' : ''
                  }`}
                >
                  <img
                    ref={leftDoorImgRef}
                    src={WEDDING_IMAGES.carvedDoors}
                    alt="Left carved teakwood palace door"
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    onLoad={verifyDoorImagesDecoded}
                    className="w-full h-full object-cover object-[24%_center] block opacity-100 visible"
                  />
                </motion.div>

                {/* Right Carved Wooden Door Leaf (flat translate3d(0,0,0) while closed; 3D rotateY activates only on tap) */}
                <motion.div
                  initial={false}
                  animate={
                    phase === 'flying'
                      ? { rotateY: prefersReducedMotion ? 20 : 112 }
                      : undefined
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.3 : 1.1,
                    ease: LUXURY_EASE,
                  }}
                  style={
                    phase === 'closed'
                      ? {
                          opacity: 1,
                          visibility: 'visible',
                          transform: 'translate3d(0, 0, 0)',
                        }
                      : undefined
                  }
                  className={`relative w-1/2 h-full origin-right overflow-hidden rounded-tr-[16%] bg-[#4B2C1B] shadow-[inset_3px_0_10px_rgba(20,10,5,0.52)] opacity-100 visible ${
                    phase === 'flying' ? 'gpu-layer [transform-style:preserve-3d]' : ''
                  }`}
                >
                  <img
                    ref={rightDoorImgRef}
                    src={WEDDING_IMAGES.carvedDoors}
                    alt="Right carved teakwood palace door"
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    onLoad={verifyDoorImagesDecoded}
                    className="w-full h-full object-cover object-[76%_center] block opacity-100 visible"
                  />
                </motion.div>
              </div>
            </div>

            {/* Subtle golden keyhole / brass door-ring shimmer pulse strictly at z-20 above the doors */}
            {phase === 'closed' && !prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[26.2%] right-[26.2%] top-[37.4%] bottom-[12.6%] z-20"
              >
                <span className="pointer-events-none absolute left-1/2 top-[53%] w-12 h-12 rounded-full door-keyhole-shimmer" />
              </div>
            )}

            {/* Subtle unboxed cue strictly at z-30 along the bottom threshold — tappable to open doors */}
            <motion.div
              initial={false}
              animate={{ opacity: phase === 'closed' ? 1 : 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`absolute bottom-[4.2%] inset-x-0 z-30 flex justify-center ${
                phase === 'closed' ? '' : 'pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={handleTapDoors}
                disabled={phase !== 'closed'}
                className="font-label text-[10px] tracking-[2.4px] uppercase text-[#5A4216] animate-door-tap-breathe cursor-pointer bg-transparent border-0 px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
              >
                Tap doors to open
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
