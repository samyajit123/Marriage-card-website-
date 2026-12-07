import { CalendarPlus, Check, MapPin, Phone } from 'lucide-react';
import type { Ref } from 'react';
import { useState } from 'react';
import {
  COUPLE_DETAILS,
  downloadWeddingCalendarEvent,
  WEDDING_IMAGES,
} from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { ResilientImage } from './ResilientImage';

interface RsvpSectionProps {
  frameRef?: Ref<HTMLElement>;
}

export function RsvpSection({ frameRef }: RsvpSectionProps = {}) {
  const [calendarSaved, setCalendarSaved] = useState(false);
  const { ref: mergedFrameRef, isVisible } = useInViewVisible<HTMLElement>(
    frameRef,
    0.2,
    false
  );

  const handleAddToCalendar = () => {
    downloadWeddingCalendarEvent();
    setCalendarSaved(true);
  };

  return (
    <section
      ref={mergedFrameRef}
      id="blessings"
      aria-labelledby="family-contact-heading"
      className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden pt-4 sm:pt-6 pb-0 m-0 paper-texture-parchment flex flex-col snap-start ${
        !isVisible ? 'section-anim-paused' : ''
      }`}
    >
      {/* Subtle warm glowing fireflies rising softly around the blessings card & footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        <span className="footer-firefly animate-firefly-1 absolute left-[10%] bottom-[44%] w-[3px] h-[3px]" />
        <span className="footer-firefly animate-firefly-2 absolute left-[88%] bottom-[48%] w-[3px] h-[3px]" />
        <span className="footer-firefly animate-firefly-4 absolute left-[16%] bottom-[74%] w-[2.5px] h-[2.5px]" />
        <span className="footer-firefly animate-firefly-5 absolute left-[82%] bottom-[72%] w-[2.5px] h-[2.5px]" />
      </div>

      {/* Refined Family Contact, Blessings & Event Actions Card centered cleanly above the anchored temple footer */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-4 sm:px-5 pb-[152px] sm:pb-[192px] w-full max-w-lg mx-auto min-h-0">
        <div className="relative w-full rounded-2xl border border-[#C6923A]/75 bg-[#F8EEDB]/72 p-1.5 sm:p-2 shadow-[0_10px_30px_rgba(92,38,14,0.1)]">
          <div className="rounded-xl border border-[#C6923A]/40 px-4 py-4 sm:py-5 flex flex-col items-center text-center gap-2 sm:gap-2.5">
            <span className="font-script text-[25px] sm:text-[29px] leading-[1.2] text-[#B84A1C]">
              With love &amp; gratitude
            </span>

            <h2
              id="family-contact-heading"
              className="font-royal text-[17.5px] sm:text-[20px] leading-[1.25] tracking-[0.14em] font-semibold text-[#2D1810] uppercase text-balance"
            >
              FAMILY CONTACT &amp; BLESSINGS
            </h2>

            <div aria-hidden="true" className="flex items-center justify-center gap-3 w-full max-w-[170px]">
              <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C6923A] to-[#C6923A]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
              <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C6923A] to-[#C6923A]" />
            </div>

            <p className="font-display text-[17px] sm:text-[19px] font-semibold text-[#2D1810]">
              {COUPLE_DETAILS.hostingFamily}
            </p>

            <p className="font-display italic text-[14.5px] sm:text-[16.5px] leading-[1.4] text-[#61412B] max-w-sm text-balance">
              We look forward to celebrating with you and receiving your warmest blessings.
            </p>

            {/* Luxury Editorial Stationery Action & Family Contact Block */}
            <div className="w-full flex flex-col gap-2.5 pt-1">
              {/* Primary Action Stack: Two Full-Width Horizontal Stationery Buttons */}
              <div className="flex flex-col gap-2 w-full">
                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FAF2E4] border border-[#C6923A] font-royal text-[#5C3419] text-[10.5px] leading-none font-semibold tracking-[0.14em] uppercase whitespace-nowrap hover:bg-[#F2E3C9] hover:border-[#A87424] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] cursor-pointer"
                >
                  {calendarSaved ? (
                    <Check
                      strokeWidth={1.5}
                      className="w-3.5 h-3.5 text-[#9A6B26] shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <CalendarPlus
                      strokeWidth={1.25}
                      className="w-3.5 h-3.5 text-[#9A6B26] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{calendarSaved ? 'SAVED 27 DEC' : 'ADD TO CALENDAR'}</span>
                </button>

                <a
                  href={COUPLE_DETAILS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#7E2B18] border border-[#C6923A]/80 font-royal text-[#F9E8C9] text-[10.5px] leading-none font-semibold tracking-[0.14em] uppercase whitespace-nowrap hover:bg-[#6A2212] hover:border-[#C6923A] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A]"
                >
                  <MapPin
                    strokeWidth={1.25}
                    className="w-3.5 h-3.5 text-[#E8C87A] shrink-0"
                    aria-hidden="true"
                  />
                  <span>GET DIRECTIONS</span>
                </a>
              </div>

              {/* Subtle Antique-Gold Divider + Tiny FAMILY CONTACTS Label */}
              <div className="flex items-center justify-center gap-2.5 w-full pt-0.5">
                <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C6923A]/55 to-[#C6923A]/75" />
                <span className="font-royal text-[8.5px] leading-none tracking-[0.22em] font-semibold uppercase text-[#8C5C1C] whitespace-nowrap">
                  FAMILY CONTACTS
                </span>
                <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C6923A]/55 to-[#C6923A]/75" />
              </div>

              {/* Family Contact Row: Understated Hairline Stationery Chips */}
              <div className="grid grid-cols-2 gap-2 w-full">
                {COUPLE_DETAILS.contacts.map((item) => (
                  <a
                    key={item.tel}
                    href={`tel:${item.tel}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F6E8D0]/80 border border-[#C6923A]/70 text-[#4A2811] text-[10.5px] leading-none font-medium tracking-[0.03em] py-2 px-2 hover:bg-[#EFE0C2] hover:border-[#C6923A] active:scale-[0.98] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] whitespace-nowrap tabular-nums"
                  >
                    <Phone
                      strokeWidth={1.25}
                      className="w-3 h-3 text-[#9A6B26] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edge-to-Edge Watercolor Lotus Pond, Temple & Tropical Foliage Footer pinned flush to bottom-0 */}
      <footer className="pointer-events-none absolute bottom-0 left-0 right-0 w-full m-0 p-0 leading-none overflow-hidden z-10">
        <div className="relative w-full h-[calc(var(--frame-h)*0.24)] min-h-[150px] max-h-[225px] temple-blend-mask mix-blend-multiply overflow-hidden">
          {/* 1. Rock-solid static base layer (protects stone gopurams & temple towers) */}
          <ResilientImage
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt="Illustrated South Indian temple domes and lush green banana leaves"
            fallbackLabel="Gundagi Function Hall, Sindagi"
            className="block w-full h-full object-cover object-bottom transform-none"
          />

          {/* 2a. Left & Center Banana Trees — feathered lower-foliage sway (5.5s) */}
          <img
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none block absolute inset-0 w-full h-full object-cover object-bottom footer-foliage-left"
          />

          {/* 2b. Right Palm Fronds — offset breeze sway (6.8s) */}
          <img
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none block absolute inset-0 w-full h-full object-cover object-bottom footer-foliage-right"
          />
        </div>

        {/* 3. Subtle warm-gold fireflies drifting softly among the swaying leaves and lotus pond */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <span className="footer-firefly animate-firefly-1 absolute left-[14%] bottom-[38%] w-[2.5px] h-[2.5px]" />
          <span className="footer-firefly animate-firefly-2 absolute left-[28%] bottom-[22%] w-[3px] h-[3px]" />
          <span className="footer-firefly animate-firefly-3 absolute left-[46%] bottom-[18%] w-[2px] h-[2px]" />
          <span className="footer-firefly animate-firefly-4 absolute left-[62%] bottom-[26%] w-[3px] h-[3px]" />
          <span className="footer-firefly animate-firefly-5 absolute left-[76%] bottom-[42%] w-[2.5px] h-[2.5px]" />
          <span className="footer-firefly animate-firefly-6 absolute left-[86%] bottom-[24%] w-[2px] h-[2px]" />
        </div>
      </footer>
    </section>
  );
}
