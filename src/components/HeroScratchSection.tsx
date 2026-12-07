import { Check, MapPin, Plus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { useEffect, useState } from 'react';
import {
  COUPLE_DETAILS,
  downloadWeddingCalendarEvent,
  WEDDING_IMAGES,
} from '../data/weddingData';
import { ResilientImage } from './ResilientImage';

const REEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Sunday, 27 December 2026 at 12:15 PM IST (Abhijit Lagna)
const TARGET_TIMESTAMP = new Date('2026-12-27T12:15:00+05:30').getTime();

function getCountdownParts() {
  const diff = Math.max(0, TARGET_TIMESTAMP - Date.now());
  return {
    days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0'),
    hrs: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
    min: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
    sec: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
  };
}

function GoldFiligreeRule() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-3 w-full max-w-[230px]">
      <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C6923A] to-[#C6923A]" />
      <span className="w-1.5 h-1.5 rotate-45 border border-[#C6923A] bg-[#B84A1C]" />
      <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C6923A] to-[#C6923A]" />
    </div>
  );
}

function CountdownDigitReel({
  digit,
  prefersReducedMotion,
}: {
  digit: string;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <span className="relative inline-flex items-center justify-center overflow-hidden h-[1.2em] min-w-[0.68em] countdown-reel-mask">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={digit}
          initial={
            prefersReducedMotion ? { opacity: 0 } : { y: '-100%', opacity: 0.25 }
          }
          animate={{ y: '0%', opacity: 1 }}
          exit={
            prefersReducedMotion ? { opacity: 0 } : { y: '100%', opacity: 0.25 }
          }
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            ease: REEL_EASE,
          }}
          className="inline-block leading-none"
        >
          {digit}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface HeroScratchSectionProps {
  portraitFrameRef?: Ref<HTMLElement>;
  countdownFrameRef?: Ref<HTMLElement>;
}

export function HeroScratchSection({
  portraitFrameRef,
  countdownFrameRef,
}: HeroScratchSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [countdown, setCountdown] = useState(getCountdownParts);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleAddToCalendar = () => {
    downloadWeddingCalendarEvent();
    setCalendarSaved(true);
  };

  return (
    <>
      {/* FRAME 4A — Dedicated 100dvh Frame: Save the Date + Watercolor Couple Portrait Arch */}
      <section
        ref={portraitFrameRef}
        id="invitation-portrait-top"
        aria-label="Save the Date watercolor portrait of Pooja and Prasad"
        className="relative h-[100dvh] w-full overflow-hidden py-8 px-6 paper-texture-parchment flex flex-col items-center justify-center gap-6 sm:gap-7 border-b border-[#C6923A]/25 snap-start"
      >
        {/* Royal Editorial Header */}
        <header className="flex flex-col items-center text-center gap-1 max-w-lg shrink-0">
          <span className="font-script text-[30px] sm:text-[34px] leading-[1.35] text-[#B84A1C]">
            Save the Date
          </span>

          <h2 className="font-royal text-[28px] sm:text-[36px] leading-[1.2] tracking-[0.14em] font-semibold text-[#2D1810] uppercase text-balance">
            POOJA <span className="font-display italic text-[#C6923A] font-normal">&amp;</span> PRASAD
          </h2>
        </header>

        {/* Centerpiece: Watercolor Couple Portrait with Double Antique-Gold Hairline Arch & Subtle Warm Inner Shadow */}
        <div className="relative w-full flex flex-col items-center shrink-0">
          <div className="relative w-full max-w-[min(310px,calc(58dvh*0.78))] sm:max-w-[min(350px,calc(60dvh*0.8))] rounded-t-full border border-[#C6923A] bg-[#F3E2C7]/70 p-2 shadow-[0_12px_34px_rgba(92,38,14,0.14)]">
            <div className="relative w-full h-[min(390px,56dvh)] sm:h-[min(430px,58dvh)] rounded-t-full border border-[#C6923A]/85 overflow-hidden bg-[#F3E2C7]">
              <ResilientImage
                src={WEDDING_IMAGES.heroWatercolorPortrait}
                alt="Watercolor portrait of Pooja and Prasad framed by soft golden bokeh"
                fallbackLabel="Pooja & Prasad"
                className="object-cover object-top w-full h-full"
              />
              {/* Subtle inner warm shadow blending watercolor paper into parchment */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_0_0_24px_rgba(139,90,43,0.14)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FRAME 4B — Dedicated 100dvh Frame: Muhurtham Plaque, Rolling Jackpot Countdown & Actions */}
      <section
        ref={countdownFrameRef}
        id="invitation-countdown-bottom"
        aria-label="Muhurtham schedule and live countdown"
        className="relative h-[100dvh] w-full overflow-hidden py-8 px-6 paper-texture-parchment flex flex-col items-center justify-center gap-7 sm:gap-9 border-b border-[#C6923A]/35 snap-start"
      >
        {/* Centered Muhurtham Plaque with Thin Gold Filigree Dividers */}
        <div className="w-full max-w-md flex flex-col items-center text-center gap-3.5 px-4 py-1">
          <GoldFiligreeRule />

          <div className="flex flex-col items-center gap-1.5 py-1">
            <span className="font-royal text-[11px] leading-[16px] tracking-[0.28em] font-semibold uppercase text-[#A06B1F]">
              MUHURTHAM
            </span>

            <h3 className="font-royal text-[20px] sm:text-[24px] leading-[1.3] tracking-[0.12em] font-semibold uppercase text-[#2D1810] tabular-nums">
              SUNDAY, 27 DECEMBER 2026
            </h3>

            <p className="font-display italic text-[21px] sm:text-[24px] leading-[1.35] font-medium text-[#B84A1C] tabular-nums">
              12:15 PM &nbsp;•&nbsp; Abhijit Lagna
            </p>

            <p className="mt-1 font-display text-[16px] sm:text-[18px] leading-[1.5] font-medium text-[#5A3B24] max-w-sm text-balance">
              Gundagi Function Hall, Moratagi Road, Sindagi, Vijayapura – 586128
            </p>
          </div>

          <GoldFiligreeRule />
        </div>

        {/* 4-Column Frameless Mechanical Reel Countdown Directly on Parchment */}
        <div
          className="grid grid-cols-4 gap-3 sm:gap-6 w-full max-w-sm py-1"
          aria-label="Countdown to 27 December 2026 at 12:15 PM IST"
        >
          {[
            { value: countdown.days, label: 'DAYS' },
            { value: countdown.hrs, label: 'HRS' },
            { value: countdown.min, label: 'MIN' },
            { value: countdown.sec, label: 'SEC' },
          ].map((unit) => (
            <div key={unit.label} className="flex flex-col items-center gap-1.5">
              <div className="inline-flex items-center justify-center font-royal text-[34px] sm:text-[42px] leading-none font-semibold text-[#B84A1C] tabular-nums">
                {unit.value.split('').map((digit, digitIndex) => (
                  <CountdownDigitReel
                    key={`${unit.label}-${digitIndex}`}
                    digit={digit}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                ))}
              </div>
              <span className="font-royal text-[10px] sm:text-[11px] leading-[14px] tracking-[0.22em] font-semibold uppercase text-[#2D1810]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Action Buttons: + ADD TO CALENDAR (Gold Outline) & GET DIRECTIONS (Solid Burnt Saffron) */}
        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
          <button
            type="button"
            onClick={handleAddToCalendar}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#F8EEDB]/80 text-[#2D1810] border border-[#C6923A] px-5 py-2.5 font-royal text-[10.5px] leading-[16px] tracking-[0.18em] font-semibold uppercase transition-colors duration-200 hover:bg-[#EBD6B3] hover:border-[#A87424] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] cursor-pointer whitespace-nowrap shrink-0"
          >
            {calendarSaved ? (
              <Check className="w-4 h-4 text-[#B84A1C]" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4 text-[#B84A1C]" aria-hidden="true" />
            )}
            <span>{calendarSaved ? 'SAVED FOR 27 DEC' : 'ADD TO CALENDAR'}</span>
          </button>

          <a
            href={COUPLE_DETAILS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#B84A1C] text-[#FBF4E7] border border-[#C6923A] px-6 py-2.5 font-royal text-[10.5px] leading-[16px] tracking-[0.18em] font-semibold uppercase shadow-sm transition-colors duration-200 hover:bg-[#9A3B14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] whitespace-nowrap shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-[#F4D590]" aria-hidden="true" />
            <span>GET DIRECTIONS</span>
          </a>
        </div>
      </section>
    </>
  );
}
