import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, type Ref, useEffect, useState } from 'react';
import { WEDDING_IMAGES } from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { ResilientImage } from './ResilientImage';

const REEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Sunday, 27 December 2026 at 12:15 PM IST (Abhijit Lagna)
const TARGET_TIMESTAMP = new Date('2026-12-27T12:15:00+05:30').getTime();

// Delicate drifting petals around the arched watercolor couple portrait
const PORTRAIT_PETALS = [
  { id: 1, top: '14%', width: 9, height: 6, dir: 'lr', dur: '13s', delay: '-2.5s' },
  { id: 2, top: '28%', width: 8, height: 5.5, dir: 'rl', dur: '14.5s', delay: '-6.4s' },
  { id: 3, top: '46%', width: 10, height: 6.5, dir: 'lr', dur: '15.2s', delay: '-9.2s' },
  { id: 4, top: '66%', width: 8.5, height: 5.5, dir: 'rl', dur: '13.8s', delay: '-4.1s' },
] as const;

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
  const [countdown, setCountdown] = useState(getCountdownParts);
  const { ref: mergedPortraitRef, isVisible: isPortraitVisible } =
    useInViewVisible<HTMLElement>(portraitFrameRef, 0.2, false);
  const { ref: mergedCountdownRef, isVisible: isCountdownVisible } =
    useInViewVisible<HTMLElement>(countdownFrameRef, 0.2, false);

  // Only tick the live countdown reels when Frame 4B is actually scrolled into view
  useEffect(() => {
    if (!isCountdownVisible) return;
    setCountdown(getCountdownParts());
    const interval = window.setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isCountdownVisible]);

  return (
    <>
      {/* FRAME 4A — Dedicated Full-Card Frame: Save the Date + Watercolor Couple Portrait Arch */}
      <section
        ref={mergedPortraitRef}
        id="invitation-portrait-top"
        aria-label="Save the Date watercolor portrait of Pooja and Prashad"
        className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] px-6 paper-texture-parchment flex flex-col items-center justify-center gap-5 sm:gap-6 border-b border-[#C6923A]/25 snap-start ${
          !isPortraitVisible ? 'section-anim-paused' : ''
        }`}
      >
        {/* Soft drifting rose petals floating gently across Frame 4A */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            {PORTRAIT_PETALS.map((petal) => {
              const style = {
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
                  style={style}
                  className={`hero-petal-el hero-petal-rose ${
                    petal.dir === 'lr'
                      ? 'animate-hero-petal-lr'
                      : 'animate-hero-petal-rl'
                  }`}
                />
              );
            })}
          </div>
        )}

        {/* Royal Editorial Header */}
        <header className="relative z-10 flex flex-col items-center text-center gap-1 max-w-lg shrink-0">
          <span className="font-script text-[30px] sm:text-[34px] leading-[1.35] text-[#B84A1C]">
            Save the Date
          </span>

          <h2 className="font-royal text-[26px] sm:text-[32px] leading-[1.2] tracking-[0.14em] font-semibold text-[#2D1810] uppercase text-balance">
            POOJA <span className="font-display italic text-[#C6923A] font-normal">&amp;</span> PRASHAD
          </h2>
        </header>

        {/* Centerpiece: Watercolor Couple Portrait with Slow Ken Burns Zoom & Traveling Gold Arch Glint */}
        <div className="relative z-10 w-full flex flex-col items-center shrink-0">
          <div className="relative w-full max-w-[min(306px,calc(var(--frame-h)*0.43))] rounded-t-full border border-[#C6923A] bg-[#F3E2C7]/75 p-2 shadow-[0_12px_34px_rgba(92,38,14,0.15)] overflow-hidden">
            {/* Traveling gold light glint gliding along the double-gold arch border */}
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-12 z-20 w-[75%] h-[180%] arch-gold-glint"
              />
            )}

            <div className="relative z-10 w-full h-[min(395px,calc(var(--frame-h)*0.55))] rounded-t-full border border-[#C6923A]/85 overflow-hidden bg-[#F3E2C7]">
              <ResilientImage
                src={WEDDING_IMAGES.heroWatercolorPortrait}
                alt="Watercolor portrait of Pooja and Prashad framed by soft golden bokeh"
                fallbackLabel="Pooja & Prashad"
                className={`object-cover object-top w-full h-full gpu-layer ${
                  prefersReducedMotion ? '' : 'animate-ken-burns'
                }`}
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

      {/* FRAME 4B — Dedicated Full-Card Frame: Muhurtham Plaque & Rolling Jackpot Countdown */}
      <section
        ref={mergedCountdownRef}
        id="invitation-countdown-bottom"
        aria-label="Muhurtham schedule and live countdown"
        className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden py-8 pb-[calc(2rem+env(safe-area-inset-bottom))] px-6 paper-texture-parchment flex flex-col items-center justify-center gap-7 sm:gap-9 border-b border-[#C6923A]/35 snap-start ${
          !isCountdownVisible ? 'section-anim-paused' : ''
        }`}
      >
        {/* Centered Muhurtham Plaque with Thin Gold Filigree Dividers */}
        <div className="w-full max-w-md flex flex-col items-center text-center gap-3.5 px-3 py-1">
          <GoldFiligreeRule />

          <div className="flex flex-col items-center gap-2 py-1">
            <span className="font-royal text-[11px] leading-[16px] tracking-[0.28em] font-semibold uppercase text-[#A06B1F]">
              MUHURTHAM
            </span>

            <h3 className="font-royal text-[19px] sm:text-[22px] leading-[1.3] tracking-[0.12em] font-semibold uppercase text-[#2D1810] tabular-nums">
              SUNDAY, 27 DECEMBER 2026
            </h3>

            {/* Auspicious Time & Lagna Badge with Warm Golden Aura Pulse */}
            <p
              className={`inline-flex items-center justify-center rounded-full border border-[#C6923A]/65 bg-[#F8EEDB]/85 px-4 py-1.5 font-display italic text-[19px] sm:text-[22px] leading-snug font-medium text-[#B84A1C] tabular-nums ${
                prefersReducedMotion ? '' : 'animate-lagna-aura'
              }`}
            >
              12:15 PM &nbsp;•&nbsp; Abhijit Lagna
            </p>

            <p className="mt-1 font-display text-[16px] sm:text-[17.5px] leading-[1.5] font-medium text-[#5A3B24] max-w-sm text-balance">
              Gundagi Function Hall, Moratagi Road, Sindagi, Vijayapura – 586128
            </p>
          </div>

          <GoldFiligreeRule />
        </div>

        {/* 4-Column Frameless Mechanical Reel Countdown Directly on Parchment */}
        <div
          className="grid grid-cols-4 gap-3 sm:gap-5 w-full max-w-sm py-1"
          aria-label="Countdown to 27 December 2026 at 12:15 PM IST"
        >
          {[
            { value: countdown.days, label: 'DAYS' },
            { value: countdown.hrs, label: 'HRS' },
            { value: countdown.min, label: 'MIN' },
            { value: countdown.sec, label: 'SEC' },
          ].map((unit) => (
            <div key={unit.label} className="flex flex-col items-center gap-1.5">
              <div className="inline-flex items-center justify-center font-royal text-[34px] sm:text-[40px] leading-none font-semibold text-[#B84A1C] tabular-nums">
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
      </section>
    </>
  );
}
