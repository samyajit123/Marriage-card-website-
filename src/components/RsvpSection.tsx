import { Phone } from 'lucide-react';
import type { Ref } from 'react';
import { COUPLE_DETAILS, WEDDING_IMAGES } from '../data/weddingData';
import { ResilientImage } from './ResilientImage';

interface RsvpSectionProps {
  frameRef?: Ref<HTMLElement>;
}

export function RsvpSection({ frameRef }: RsvpSectionProps = {}) {
  return (
    <section
      ref={frameRef}
      id="blessings"
      aria-labelledby="family-contact-heading"
      className="relative h-[100dvh] w-full overflow-hidden pt-6 sm:pt-10 paper-texture-parchment flex flex-col justify-between snap-start"
    >
      {/* Refined, minimal Family Contact & Blessings Card centered cleanly above the temple footer */}
      <div className="flex-1 flex items-center justify-center px-5 sm:px-6 w-full max-w-lg mx-auto">
        <div className="relative w-full rounded-2xl border border-[#C6923A]/75 bg-[#F8EEDB]/65 p-2 shadow-[0_10px_30px_rgba(92,38,14,0.09)]">
          <div className="rounded-xl border border-[#C6923A]/40 px-5 py-6 sm:px-9 sm:py-9 flex flex-col items-center text-center gap-3.5 sm:gap-4">
            <span className="font-script text-[28px] sm:text-[34px] leading-[1.3] text-[#B84A1C]">
              With love &amp; gratitude
            </span>

            <h2
              id="family-contact-heading"
              className="font-royal text-[19px] sm:text-[24px] leading-[1.28] tracking-[0.14em] font-semibold text-[#2D1810] uppercase text-balance"
            >
              FAMILY CONTACT &amp; BLESSINGS
            </h2>

            <div aria-hidden="true" className="flex items-center justify-center gap-3 w-full max-w-[180px]">
              <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C6923A] to-[#C6923A]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B84A1C]" />
              <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C6923A] to-[#C6923A]" />
            </div>

            <p className="font-display text-[18px] sm:text-[21px] font-semibold text-[#2D1810]">
              {COUPLE_DETAILS.hostingFamily}
            </p>

            <p className="font-display italic text-[16px] sm:text-[19px] leading-[1.5] text-[#61412B] max-w-sm text-balance">
              We look forward to celebrating with you and receiving your warmest blessings.
            </p>

            {/* Clickable Family Contact Call Buttons in Burnt Saffron & Antique Gold */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
              {COUPLE_DETAILS.contacts.map((item) => (
                <a
                  key={item.tel}
                  href={`tel:${item.tel}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full bg-[#B84A1C] text-[#FBF4E7] border border-[#C6923A] px-5 py-2.5 font-royal text-[11px] leading-[16px] tracking-[0.12em] font-semibold shadow-sm transition-colors duration-200 hover:bg-[#9A3B14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F4D590]" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Preserved Watercolor Temple & Banana Leaf Footer Illustration with masked organic tree sway */}
      <footer className="relative w-full shrink-0 overflow-hidden">
        <div className="relative w-full h-[25dvh] min-h-[148px] max-h-[245px] bg-white temple-blend-mask mix-blend-multiply overflow-hidden">
          {/* 1. Rock-solid static base layer (protects stone gopurams & temple towers) */}
          <ResilientImage
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt="Illustrated South Indian temple domes and lush green banana leaves"
            fallbackLabel="Gundagi Function Hall, Sindagi"
            className="w-full h-full object-cover object-bottom transform-none"
          />

          {/* 2a. Left & Center Banana Trees — feathered lower-foliage sway (5.5s) */}
          <img
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-bottom footer-foliage-left"
          />

          {/* 2b. Right Palm Fronds — offset breeze sway (6.8s) */}
          <img
            src={WEDDING_IMAGES.rsvpTempleFooter}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-bottom footer-foliage-right"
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
