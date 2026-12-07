import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { COUPLE_DETAILS, WEDDING_IMAGES } from '../data/weddingData';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface WatercolorMonogramSectionProps {
  garlandFrameRef?: Ref<HTMLElement>;
  inviteFrameRef?: Ref<HTMLElement>;
}

export function WatercolorMonogramSection({
  garlandFrameRef,
  inviteFrameRef,
}: WatercolorMonogramSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const step = prefersReducedMotion ? 0 : 0.16;
  const dur = prefersReducedMotion ? 0.25 : 0.8;

  return (
    <>
      {/* FRAME 2A — Dedicated 100dvh Frame: Mirrored Garlands, Sacred Emblem & P & P Wreath */}
      <section
        ref={garlandFrameRef}
        id="blessing"
        aria-label="Wedding blessing and floral monogram"
        className="relative h-[100dvh] w-full overflow-hidden bg-[#F3E2C7] flex flex-col items-center justify-center px-6 py-8 border-b border-[#C6923A]/25 snap-start"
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

        {/* Center Content: Sacred Emblem + Kannada Invocation + Botanical P & P Wreath */}
        <div className="relative z-10 w-full max-w-lg mx-auto flex flex-col items-center justify-center text-center gap-5 sm:gap-7 pt-10 sm:pt-12">
          <motion.header
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.08, duration: dur, ease: LUXURY_EASE }}
            className="flex flex-col items-center text-center gap-2.5"
          >
            <div className="w-11 h-11 rounded-full border border-[#C6923A]/75 bg-[#F8EEDB]/75 flex items-center justify-center shadow-xs">
              <svg
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="w-6 h-6 text-[#9A6520]"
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
            </div>

            <p
              lang="kn"
              className="font-kannada text-[13px] sm:text-[14px] tracking-[0.08em] text-[#8C5C1C]"
            >
              {COUPLE_DETAILS.invocation}
            </p>
          </motion.header>

          {/* Monogram Bloom with direct multiply blend against #F3E2C7 background */}
          <div
            className="relative flex items-center justify-center w-60 h-60 sm:w-72 sm:h-72 max-w-[74vw] max-h-[42dvh] aspect-square mix-blend-multiply"
            style={{ mixBlendMode: 'multiply' }}
          >
            <img
              src={WEDDING_IMAGES.botanicalWreath}
              alt="Hand-painted watercolor botanical wreath framing Pooja and Prasad's monogram"
              className="w-full h-full object-contain pointer-events-none mix-blend-multiply"
              style={{ mixBlendMode: 'multiply' }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="font-royal font-medium text-[42px] sm:text-[52px] leading-none tracking-[0.12em] text-[#2D1810] flex items-baseline">
                <span>P</span>
                <span className="font-display italic font-normal text-[38px] sm:text-[46px] text-[#B84A1C] mx-2">
                  &amp;
                </span>
                <span>P</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FRAME 2B — Dedicated 100dvh Frame: Parents' Invitation Text Only */}
      <section
        ref={inviteFrameRef}
        id="blessing-invite-copy"
        aria-label="Parents' wedding invitation"
        className="relative h-[100dvh] w-full overflow-hidden bg-[#F3E2C7] flex flex-col items-center justify-center px-6 py-10 border-b border-[#C6923A]/35 snap-start"
        style={{ backgroundColor: '#F3E2C7' }}
      >
        <div className="w-full max-w-md mx-auto flex flex-col items-center text-center gap-3 sm:gap-3.5 px-2">
          {/* Subtle top antique-gold filigree ornament */}
          <div aria-hidden="true" className="flex items-center gap-3 mb-1">
            <span className="w-10 h-px bg-[#C6923A]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
            <span className="w-10 h-px bg-[#C6923A]/70" />
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.12 + step * 0.5, duration: dur, ease: LUXURY_EASE }}
            className="font-display text-[21px] sm:text-[25px] leading-snug font-semibold text-[#2D1810]"
          >
            {COUPLE_DETAILS.bride.parents}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.12 + step * 1.1, duration: dur, ease: LUXURY_EASE }}
            className="font-display italic text-[19px] sm:text-[22px] leading-relaxed text-[#61412B]"
          >
            cordially invite you to the auspicious wedding of their daughter
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.12 + step * 1.8, duration: dur, ease: LUXURY_EASE }}
            className="mt-1 font-royal font-semibold text-[30px] sm:text-[38px] leading-[1.25] tracking-[0.1em] uppercase text-[#2D1810] text-balance"
          >
            <span>{COUPLE_DETAILS.bride.name}</span>{' '}
            <span className="font-display text-[17px] sm:text-[20px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
              ({COUPLE_DETAILS.bride.degree})
            </span>{' '}
            <span className="block font-script text-[38px] sm:text-[44px] leading-[1.45] text-[#B84A1C] font-normal normal-case tracking-normal my-0.5">
              with
            </span>
            <span>{COUPLE_DETAILS.groom.name}</span>{' '}
            <span className="font-display text-[17px] sm:text-[20px] font-medium normal-case tracking-[0.04em] text-[#61412B]">
              ({COUPLE_DETAILS.groom.degree})
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.12 + step * 2.4, duration: dur, ease: LUXURY_EASE }}
            className="mt-1 font-display text-[17px] sm:text-[19px] leading-relaxed text-[#61412B]"
          >
            (S/o {COUPLE_DETAILS.groom.parents})
          </motion.p>

          {/* Subtle antique-gold filigree separator */}
          <div aria-hidden="true" className="flex items-center gap-3 my-2">
            <span className="w-10 h-px bg-[#C6923A]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
            <span className="w-10 h-px bg-[#C6923A]/70" />
          </div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ delay: 0.12 + step * 3.0, duration: dur, ease: LUXURY_EASE }}
            className="font-royal text-[11.5px] sm:text-[12.5px] tracking-[0.22em] uppercase text-[#8C5C1C] font-semibold tabular-nums"
          >
            24th – 27th DECEMBER 2026 &nbsp;·&nbsp; SINDAGI
          </motion.p>
        </div>
      </section>
    </>
  );
}
