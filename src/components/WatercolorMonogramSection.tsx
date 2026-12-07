import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { COUPLE_DETAILS, WEDDING_IMAGES } from '../data/weddingData';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface WatercolorMonogramSectionProps {
  frameRef?: Ref<HTMLElement>;
}

export function WatercolorMonogramSection({
  frameRef,
}: WatercolorMonogramSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const step = prefersReducedMotion ? 0 : 0.14;
  const dur = prefersReducedMotion ? 0.25 : 0.78;

  return (
    <section
      ref={frameRef}
      id="blessing"
      aria-label="Auspicious invocation and parents' wedding invitation"
      className="relative h-[100dvh] w-full overflow-hidden bg-[#F3E2C7] flex flex-col justify-center items-center px-5 pt-12 pb-6 sm:pt-16 sm:pb-8 border-b border-[#C6923A]/35 snap-start"
      style={{ backgroundColor: '#F3E2C7' }}
    >
      {/* 1. LEFT GARLAND — Gentle Breeze Wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-[42%] mix-blend-multiply"
      >
        <motion.img
          src={WEDDING_IMAGES.toranGarland}
          alt=""
          referrerPolicy="no-referrer"
          animate={
            prefersReducedMotion ? undefined : { rotate: [-1.6, 1.6, -1.6] }
          }
          transition={{
            duration: 4.6,
            ease: 'easeInOut',
            repeat: Infinity,
          }}
          className="w-full h-auto block origin-top mix-blend-multiply"
        />
      </div>

      {/* 2. RIGHT GARLAND — Flipped strictly on outer wrapper, gentle breeze wave on inner img */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-[42%] -scale-x-100 mix-blend-multiply"
      >
        <motion.img
          src={WEDDING_IMAGES.toranGarland}
          alt=""
          referrerPolicy="no-referrer"
          animate={
            prefersReducedMotion ? undefined : { rotate: [-1.6, 1.6, -1.6] }
          }
          transition={{
            duration: 5.2,
            ease: 'easeInOut',
            repeat: Infinity,
          }}
          className="w-full h-auto block origin-top mix-blend-multiply"
        />
      </div>

      {/* Unified Full-Screen Invitation Card Content */}
      <div className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center text-center gap-2 sm:gap-2.5">
        {/* Subtle Circular Antique-Gold Emblem */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.06, duration: dur, ease: LUXURY_EASE }}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#C6923A]/75 bg-[#F8EEDB]/75 flex items-center justify-center shadow-xs mb-0.5"
        >
          <svg
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="w-5 h-5 sm:w-6 sm:h-6 text-[#9A6520]"
          >
            <circle
              cx="18"
              cy="18"
              r="14"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeDasharray="1.8 2.2"
            />
            <path
              d="M18 9C20.5 13 20.5 17 18 21C15.5 17 15.5 13 18 9Z"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <path
              d="M18 21C21.5 17.5 25 16 28 17C25.5 21 22 22 18 21Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M18 21C14.5 17.5 11 16 8 17C10.5 21 14 22 18 21Z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <circle cx="18" cy="24.5" r="1.2" fill="currentColor" />
          </svg>
        </motion.div>

        {/* Auspicious Kannada Invocation directly below emblem & hanging garlands */}
        <motion.p
          lang="kn"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.12, duration: dur, ease: LUXURY_EASE }}
          className="font-kannada text-[15px] sm:text-[17px] leading-snug tracking-[0.08em] font-medium text-[#9A6B26]"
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
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 0.5, duration: dur, ease: LUXURY_EASE }}
          className="font-display text-[20px] sm:text-[24px] leading-snug font-semibold text-[#2D1810]"
        >
          {COUPLE_DETAILS.bride.parents}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 1.1, duration: dur, ease: LUXURY_EASE }}
          className="font-display italic text-[17.5px] sm:text-[21px] leading-snug text-[#61412B] max-w-sm text-balance"
        >
          cordially invite you to the auspicious wedding of their daughter
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 1.8, duration: dur, ease: LUXURY_EASE }}
          className="mt-0.5 font-royal font-semibold text-[27px] sm:text-[36px] leading-[1.2] tracking-[0.1em] uppercase text-[#2D1810] text-balance"
        >
          <span>{COUPLE_DETAILS.bride.name}</span>{' '}
          <span className="font-display text-[16px] sm:text-[19px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
            ({COUPLE_DETAILS.bride.degree})
          </span>{' '}
          <span className="block font-script text-[34px] sm:text-[42px] leading-[1.3] text-[#B84A1C] font-normal normal-case tracking-normal my-0.5">
            with
          </span>
          <span>{COUPLE_DETAILS.groom.name}</span>{' '}
          <span className="font-display text-[16px] sm:text-[19px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
            ({COUPLE_DETAILS.groom.degree})
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 2.4, duration: dur, ease: LUXURY_EASE }}
          className="font-display text-[16px] sm:text-[18.5px] leading-snug text-[#61412B]"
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
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ delay: 0.16 + step * 3.0, duration: dur, ease: LUXURY_EASE }}
          className="font-royal text-[11px] sm:text-[12.5px] tracking-[0.22em] uppercase text-[#8C5C1C] font-semibold tabular-nums"
        >
          24TH – 27TH DECEMBER 2026 &nbsp;·&nbsp; SINDAGI
        </motion.p>
      </div>
    </section>
  );
}
