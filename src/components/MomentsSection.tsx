import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { COUPLE_DETAILS, STORY_MOMENTS } from '../data/weddingData';
import { ResilientImage } from './ResilientImage';

const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MomentsSectionProps {
  frame1Ref?: Ref<HTMLElement>;
  frame2Ref?: Ref<HTMLElement>;
  frame3Ref?: Ref<HTMLElement>;
}

export function MomentsSection({
  frame1Ref,
  frame2Ref,
  frame3Ref,
}: MomentsSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const [photo1, photo2, photo3] = STORY_MOMENTS;

  return (
    <>
      {/* FRAME 6A — Dedicated 100dvh Frame: Compact Header + Photo 1 ("Laughter by the Water") */}
      <section
        ref={frame1Ref}
        id="moments"
        aria-labelledby="moments-heading"
        className="relative h-[100dvh] w-full overflow-hidden py-6 sm:py-8 px-6 paper-texture-parchment flex flex-col items-center justify-center gap-4 sm:gap-5 border-b border-[#C6923A]/25 snap-start"
      >
        <header className="flex flex-col items-center text-center gap-1 max-w-md shrink-0">
          <span className="font-royal text-[10px] leading-[14px] tracking-[0.26em] font-semibold uppercase text-[#A06B1F]">
            OUR STORY
          </span>
          <h2
            id="moments-heading"
            className="font-royal text-[24px] md:text-[30px] leading-[1.18] tracking-[0.12em] font-semibold text-[#2D1810] uppercase text-balance"
          >
            MOMENTS TOGETHER
          </h2>
          <p className="font-script text-[25px] md:text-[29px] leading-[1.25] text-[#B84A1C]">
            Two journeys gracefully woven into one
          </p>
        </header>

        <motion.figure
          id="moment-card-0"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.7,
            ease: REVEAL_EASE,
          }}
          className="flex flex-col items-center text-center gap-3 shrink-0"
        >
          <div className="h-[52dvh] max-h-[54vh] aspect-[3/4] max-w-[80vw] rounded-t-full border border-[#C6923A] bg-[#F3E2C7]/80 p-[7px] shadow-[0_12px_28px_rgba(92,38,14,0.13)]">
            <div className="relative w-full h-full rounded-t-full overflow-hidden border border-[#C6923A]/80 bg-[#EBD6B3]">
              <ResilientImage
                src={photo1.image}
                alt={photo1.alt}
                fallbackLabel={photo1.caption}
                className={`w-full h-full ${photo1.imageClassName}`}
              />
            </div>
          </div>

          <figcaption className="flex flex-col items-center gap-0.5 px-2">
            <span className="font-display text-[21px] sm:text-[23px] leading-[26px] font-semibold italic text-[#2D1810]">
              {photo1.caption}
            </span>
            <span className="font-display text-[15px] sm:text-[16px] leading-[22px] text-[#61412B]">
              {photo1.detail}
            </span>
          </figcaption>
        </motion.figure>
      </section>

      {/* FRAME 6B — Dedicated 100dvh Frame: Photo 2 ONLY ("On Heritage Steps") */}
      <section
        ref={frame2Ref}
        id="moments-photo-2"
        aria-label={photo2.caption}
        className="relative h-[100dvh] w-full overflow-hidden py-8 px-6 paper-texture-parchment flex flex-col items-center justify-center border-b border-[#C6923A]/25 snap-start"
      >
        <motion.figure
          id="moment-card-1"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.7,
            ease: REVEAL_EASE,
          }}
          className="flex flex-col items-center text-center gap-4 shrink-0"
        >
          <div className="h-[60dvh] max-h-[62vh] aspect-[3/4] max-w-[82vw] rounded-t-full border border-[#C6923A] bg-[#F3E2C7]/80 p-[7px] shadow-[0_12px_28px_rgba(92,38,14,0.13)]">
            <div className="relative w-full h-full rounded-t-full overflow-hidden border border-[#C6923A]/80 bg-[#EBD6B3]">
              <ResilientImage
                src={photo2.image}
                alt={photo2.alt}
                fallbackLabel={photo2.caption}
                className={`w-full h-full ${photo2.imageClassName}`}
              />
            </div>
          </div>

          <figcaption className="flex flex-col items-center gap-1 px-2">
            <span className="font-display text-[22px] sm:text-[24px] leading-[28px] font-semibold italic text-[#2D1810]">
              {photo2.caption}
            </span>
            <span className="font-display text-[15.5px] sm:text-[17px] leading-[22px] text-[#61412B]">
              {photo2.detail}
            </span>
          </figcaption>
        </motion.figure>
      </section>

      {/* FRAME 6C — Dedicated 100dvh Frame: Photo 3 ONLY ("Bound by Grace" + subtle P & P ornament) */}
      <section
        ref={frame3Ref}
        id="moments-photo-3"
        aria-label={photo3.caption}
        className="relative h-[100dvh] w-full overflow-hidden py-8 px-6 paper-texture-parchment flex flex-col items-center justify-center gap-5 border-b border-[#C6923A]/35 snap-start"
      >
        <motion.figure
          id="moment-card-2"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.7,
            ease: REVEAL_EASE,
          }}
          className="flex flex-col items-center text-center gap-4 shrink-0"
        >
          <div className="h-[58dvh] max-h-[60vh] aspect-[3/4] max-w-[82vw] rounded-t-full border border-[#C6923A] bg-[#F3E2C7]/80 p-[7px] shadow-[0_12px_28px_rgba(92,38,14,0.13)]">
            <div className="relative w-full h-full rounded-t-full overflow-hidden border border-[#C6923A]/80 bg-[#EBD6B3]">
              <ResilientImage
                src={photo3.image}
                alt={photo3.alt}
                fallbackLabel={photo3.caption}
                className={`w-full h-full ${photo3.imageClassName}`}
              />
            </div>
          </div>

          <figcaption className="flex flex-col items-center gap-1 px-2">
            <span className="font-display text-[22px] sm:text-[24px] leading-[28px] font-semibold italic text-[#2D1810]">
              {photo3.caption}
            </span>
            <span className="font-display text-[15.5px] sm:text-[17px] leading-[22px] text-[#61412B]">
              {photo3.detail}
            </span>
          </figcaption>
        </motion.figure>

        {/* Subtle P & P editorial divider */}
        <div aria-hidden="true" className="flex items-center gap-3 shrink-0">
          <span className="w-12 h-px bg-[#C6923A]/65" />
          <span className="font-royal text-[13px] tracking-[0.24em] text-[#8C5C1C] font-semibold">
            {COUPLE_DETAILS.monogram}
          </span>
          <span className="w-12 h-px bg-[#C6923A]/65" />
        </div>
      </section>
    </>
  );
}
