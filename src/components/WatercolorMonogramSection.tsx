import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { COUPLE_DETAILS, WEDDING_IMAGES } from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface WatercolorMonogramSectionProps {
  frameRef?: Ref<HTMLElement>;
}

function SmallHangingBell({ id }: { id: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="block w-px h-7 bg-gradient-to-b from-[#B8832E] to-[#8C5916]" />
      <svg
        viewBox="0 0 28 34"
        fill="none"
        aria-hidden="true"
        className="w-[15px] h-[18px] -mt-[1px] drop-shadow-[0_2px_3px_rgba(78,46,16,0.28)]"
      >
        <defs>
          <linearGradient id={`s2Bell-${id}`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#8E5B18" />
            <stop offset="40%" stopColor="#E6BC63" />
            <stop offset="60%" stopColor="#FFF0B8" />
            <stop offset="100%" stopColor="#7A4A12" />
          </linearGradient>
        </defs>
        <circle cx="14" cy="3" r="1.8" fill="#E8C26A" stroke="#8C5916" strokeWidth="0.9" />
        <path
          d="M10 7.5 C8 10.5 7 16.5 4.8 22 C4 24 3 25 2.2 26 C6 28 22 28 25.8 26 C25 25 24 24 23.2 22 C21 16.5 20 10.5 18 7.5 C16.2 6.3 11.8 6.3 10 7.5 Z"
          fill={`url(#s2Bell-${id})`}
          stroke="#7A4B12"
          strokeWidth="0.85"
        />
        <circle cx="14" cy="29.4" r="2" fill="#C48A2C" stroke="#6E4110" strokeWidth="0.7" />
      </svg>
    </div>
  );
}

export function WatercolorMonogramSection({
  frameRef,
}: WatercolorMonogramSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const { ref: mergedFrameRef, isVisible } = useInViewVisible<HTMLElement>(
    frameRef,
    0.2,
    false
  );
  const step = prefersReducedMotion ? 0 : 0.14;
  const dur = prefersReducedMotion ? 0.25 : 0.78;
  const initialY = prefersReducedMotion ? 0 : 14;

  return (
    <section
      ref={mergedFrameRef}
      id="blessing"
      aria-label="Auspicious invocation and parents' wedding invitation"
      className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden bg-[#F3E2C7] flex flex-col justify-center items-center px-5 pt-14 pb-[calc(1.5rem+env(safe-area-inset-bottom))] border-b border-[#C6923A]/35 snap-start ${
        !isVisible ? 'section-anim-paused' : ''
      }`}
      style={{ backgroundColor: '#F3E2C7' }}
    >
      {/* 1. LEFT HANGING GARLAND & BRASS BELL — Temple-Breeze Sway (-2deg <-> 2deg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-[43%] overflow-visible"
      >
        <div
          className={`relative w-full origin-top gpu-layer ${
            prefersReducedMotion ? '' : 'animate-section2-breeze-left'
          }`}
        >
          <img
            src={WEDDING_IMAGES.toranGarland}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-auto block mix-blend-multiply"
          />
          <div className="absolute left-[26%] top-[62%]">
            <SmallHangingBell id="left" />
          </div>
        </div>
      </div>

      {/* 2. RIGHT HANGING GARLAND & BRASS BELL — Mirrored Breeze Sway (-2deg <-> 2deg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[43%] overflow-visible"
      >
        <div
          className={`relative w-full origin-top gpu-layer ${
            prefersReducedMotion ? '' : 'animate-section2-breeze-right'
          }`}
        >
          <img
            src={WEDDING_IMAGES.toranGarland}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-auto block -scale-x-100 mix-blend-multiply"
          />
          <div className="absolute right-[26%] top-[62%]">
            <SmallHangingBell id="right" />
          </div>
        </div>
      </div>

      {/* Unified Full-Screen Invitation Card Content */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center text-center gap-2 sm:gap-2.5">
        {/* Slowly Rotating Top Circular Antique-Gold Emblem */}
        <motion.div
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.06, duration: dur, ease: LUXURY_EASE }}
          className="relative w-11 h-11 rounded-full border border-[#C6923A]/75 bg-[#F8EEDB]/80 flex items-center justify-center shadow-xs mb-0.5 gpu-layer"
        >
          <svg
            viewBox="0 0 44 44"
            fill="none"
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full text-[#C6923A] gpu-layer ${
              prefersReducedMotion ? '' : 'animate-emblem-slow-spin'
            }`}
          >
            <circle
              cx="22"
              cy="22"
              r="18.5"
              stroke="currentColor"
              strokeWidth="0.85"
              strokeDasharray="2 2.8"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <circle
                key={deg}
                cx="22"
                cy="3.5"
                r="1"
                fill="currentColor"
                transform={`rotate(${deg} 22 22)`}
              />
            ))}
          </svg>
          <svg
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="relative z-10 w-5 h-5 text-[#9A6520]"
          >
            <path
              d="M18 9C20.5 13 20.5 17 18 21C15.5 17 15.5 13 18 9Z"
              stroke="currentColor"
              strokeWidth="1.15"
            />
            <path
              d="M18 21C21.5 17.5 25 16 28 17C25.5 21 22 22 18 21Z"
              stroke="currentColor"
              strokeWidth="1.05"
            />
            <path
              d="M18 21C14.5 17.5 11 16 8 17C10.5 21 14 22 18 21Z"
              stroke="currentColor"
              strokeWidth="1.05"
            />
            <circle cx="18" cy="24.5" r="1.25" fill="currentColor" />
          </svg>
        </motion.div>

        {/* Auspicious Kannada Invocation directly below emblem & hanging garlands */}
        <motion.p
          lang="kn"
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.12, duration: dur, ease: LUXURY_EASE }}
          className="font-kannada text-[15px] sm:text-[16.5px] leading-snug tracking-[0.08em] font-medium text-[#9A6B26] gpu-layer"
        >
          || ಓಂ ಗಣೇಶಾಯ ನಮಃ ||
        </motion.p>

        {/* Subtle antique-gold filigree divider */}
        <div aria-hidden="true" className="flex items-center gap-3 my-1">
          <span className="w-9 sm:w-11 h-px bg-[#C6923A]/70" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
          <span className="w-9 sm:w-11 h-px bg-[#C6923A]/70" />
        </div>

        {/* Parents' Invitation Block */}
        <motion.p
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 0.5, duration: dur, ease: LUXURY_EASE }}
          className="font-display text-[20px] sm:text-[23px] leading-snug font-semibold text-[#2D1810] gpu-layer"
        >
          {COUPLE_DETAILS.bride.parents}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 1.1, duration: dur, ease: LUXURY_EASE }}
          className="font-display italic text-[17.5px] sm:text-[19.5px] leading-snug text-[#61412B] max-w-sm text-balance gpu-layer"
        >
          cordially invite you to the auspicious wedding of their daughter
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 1.8, duration: dur, ease: LUXURY_EASE }}
          className="mt-0.5 font-royal font-semibold text-[27px] sm:text-[32px] leading-[1.2] tracking-[0.1em] uppercase text-[#2D1810] text-balance gpu-layer"
        >
          <span>{COUPLE_DETAILS.bride.name}</span>{' '}
          <span className="font-display text-[16px] sm:text-[18px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
            ({COUPLE_DETAILS.bride.degree})
          </span>{' '}
          <span className="block font-script text-[34px] sm:text-[40px] leading-[1.3] text-[#B84A1C] font-normal normal-case tracking-normal my-0.5">
            with
          </span>
          <span>{COUPLE_DETAILS.groom.name}</span>{' '}
          <span className="font-display text-[16px] sm:text-[18px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
            ({COUPLE_DETAILS.groom.degree})
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 2.4, duration: dur, ease: LUXURY_EASE }}
          className="font-display text-[16px] sm:text-[17.5px] leading-snug text-[#61412B] gpu-layer"
        >
          (S/o {COUPLE_DETAILS.groom.parents})
        </motion.p>

        {/* Bottom antique-gold filigree separator */}
        <div aria-hidden="true" className="flex items-center gap-3 my-1.5">
          <span className="w-10 h-px bg-[#C6923A]/70" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
          <span className="w-10 h-px bg-[#C6923A]/70" />
        </div>

        <motion.p
          initial={{ opacity: 0, y: initialY }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 3.0, duration: dur, ease: LUXURY_EASE }}
          className="font-royal text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-[#8C5C1C] font-semibold tabular-nums gpu-layer"
        >
          24TH – 27TH DECEMBER 2026 &nbsp;•&nbsp; SINDAGI
        </motion.p>
      </div>
    </section>
  );
}
