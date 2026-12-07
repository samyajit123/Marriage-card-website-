import { motion, useReducedMotion } from 'motion/react';
import type { CSSProperties, Ref } from 'react';
import { COUPLE_DETAILS, STORY_MOMENTS } from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { ResilientImage } from './ResilientImage';

const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const GALLERY_PETALS = [
  { id: 1, top: '12%', width: 9, height: 6, dir: 'lr', dur: '13.5s', delay: '-2.2s' },
  { id: 2, top: '34%', width: 8, height: 5.2, dir: 'rl', dur: '15s', delay: '-7.1s' },
  { id: 3, top: '62%', width: 9.5, height: 6.2, dir: 'lr', dur: '14.2s', delay: '-4.6s' },
] as const;

function GalleryFloatingPetals({ disabled }: { disabled: boolean | null }) {
  if (disabled) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {GALLERY_PETALS.map((petal) => {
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
  );
}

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

  const { ref: merged1Ref, isVisible: isVisible1 } =
    useInViewVisible<HTMLElement>(frame1Ref, 0.2, false);
  const { ref: merged2Ref, isVisible: isVisible2 } =
    useInViewVisible<HTMLElement>(frame2Ref, 0.2, false);
  const { ref: merged3Ref, isVisible: isVisible3 } =
    useInViewVisible<HTMLElement>(frame3Ref, 0.2, false);

  return (
    <>
      {/* FRAME 6A — Dedicated Full-Card Frame: Compact Header + Photo 1 ("Laughter by the Water") */}
      <section
        ref={merged1Ref}
        id="moments"
        aria-labelledby="moments-heading"
        className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] px-5 paper-texture-parchment flex flex-col items-center justify-center gap-4 border-b border-[#C6923A]/25 snap-start ${
          !isVisible1 ? 'section-anim-paused' : ''
        }`}
      >
        <GalleryFloatingPetals disabled={prefersReducedMotion} />

        <header className="relative z-10 flex flex-col items-center text-center gap-0.5 max-w-md shrink-0">
          <span className="font-royal text-[10px] leading-[14px] tracking-[0.26em] font-semibold uppercase text-[#A06B1F]">
            OUR STORY
          </span>
          <h2
            id="moments-heading"
            className="font-royal text-[24px] sm:text-[28px] leading-[1.18] tracking-[0.12em] font-semibold text-[#2D1810] uppercase text-balance"
          >
            MOMENTS TOGETHER
          </h2>
          <p className="font-script text-[25px] sm:text-[28px] leading-[1.2] text-[#B84A1C]">
            Two journeys gracefully woven into one
          </p>
        </header>

        <motion.figure
          id="moment-card-0"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.72,
            ease: REVEAL_EASE,
          }}
          className="relative z-10 w-full flex flex-col items-center text-center gap-3 shrink-0"
        >
          {/* Flush Edge-to-Edge Uncropped Gold Frame (max-h-[45vh] so header & caption breathe) */}
          <div className="relative inline-block w-fit max-w-full mx-auto p-0 overflow-hidden rounded-[14px] border-[1.5px] border-[#C6923A] shadow-[0_10px_28px_rgba(74,40,17,0.14)]">
            <ResilientImage
              src={photo1.image}
              alt={photo1.alt}
              fallbackLabel={photo1.caption}
              className={`w-auto h-auto max-w-full max-h-[45vh] block object-contain gpu-layer ${
                prefersReducedMotion ? '' : 'animate-ken-burns'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[12.5px] ring-1 ring-inset ring-[#F3E2C7]/60"
            />
          </div>

          <figcaption className="flex flex-col items-center gap-0.5 px-2">
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.18,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[21px] sm:text-[23px] leading-[26px] font-semibold italic text-[#2D1810]"
            >
              {photo1.caption}
            </motion.span>
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.3,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[15px] sm:text-[16px] leading-[22px] text-[#61412B]"
            >
              {photo1.detail}
            </motion.span>
          </figcaption>
        </motion.figure>
      </section>

      {/* FRAME 6B — Dedicated Full-Card Frame: Photo 2 ONLY ("On Heritage Steps") */}
      <section
        ref={merged2Ref}
        id="moments-photo-2"
        aria-label={photo2.caption}
        className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] px-5 paper-texture-parchment flex flex-col items-center justify-center border-b border-[#C6923A]/25 snap-start ${
          !isVisible2 ? 'section-anim-paused' : ''
        }`}
      >
        <GalleryFloatingPetals disabled={prefersReducedMotion} />

        <motion.figure
          id="moment-card-1"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.72,
            ease: REVEAL_EASE,
          }}
          className="relative z-10 w-full flex flex-col items-center text-center gap-4 shrink-0"
        >
          {/* Flush Edge-to-Edge Uncropped Gold Frame */}
          <div className="relative inline-block w-fit max-w-full mx-auto p-0 overflow-hidden rounded-[14px] border-[1.5px] border-[#C6923A] shadow-[0_10px_28px_rgba(74,40,17,0.14)]">
            <ResilientImage
              src={photo2.image}
              alt={photo2.alt}
              fallbackLabel={photo2.caption}
              className={`w-auto h-auto max-w-full max-h-[54vh] block object-contain gpu-layer ${
                prefersReducedMotion ? '' : 'animate-ken-burns'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[12.5px] ring-1 ring-inset ring-[#F3E2C7]/60"
            />
          </div>

          <figcaption className="flex flex-col items-center gap-1 px-2">
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.18,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[22px] sm:text-[24px] leading-[28px] font-semibold italic text-[#2D1810]"
            >
              {photo2.caption}
            </motion.span>
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.3,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[15.5px] sm:text-[17px] leading-[22px] text-[#61412B]"
            >
              {photo2.detail}
            </motion.span>
          </figcaption>
        </motion.figure>
      </section>

      {/* FRAME 6C — Dedicated Full-Card Frame: Photo 3 ONLY ("Bound by Grace" + subtle P & P ornament) */}
      <section
        ref={merged3Ref}
        id="moments-photo-3"
        aria-label={photo3.caption}
        className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full overflow-hidden py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] px-5 paper-texture-parchment flex flex-col items-center justify-center gap-4 sm:gap-5 border-b border-[#C6923A]/35 snap-start ${
          !isVisible3 ? 'section-anim-paused' : ''
        }`}
      >
        <GalleryFloatingPetals disabled={prefersReducedMotion} />

        <motion.figure
          id="moment-card-2"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{
            duration: prefersReducedMotion ? 0.25 : 0.72,
            ease: REVEAL_EASE,
          }}
          className="relative z-10 w-full flex flex-col items-center text-center gap-4 shrink-0"
        >
          {/* Flush Edge-to-Edge Uncropped Gold Frame */}
          <div className="relative inline-block w-fit max-w-full mx-auto p-0 overflow-hidden rounded-[14px] border-[1.5px] border-[#C6923A] shadow-[0_10px_28px_rgba(74,40,17,0.14)]">
            <ResilientImage
              src={photo3.image}
              alt={photo3.alt}
              fallbackLabel={photo3.caption}
              className={`w-auto h-auto max-w-full max-h-[54vh] block object-contain gpu-layer ${
                prefersReducedMotion ? '' : 'animate-ken-burns'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[12.5px] ring-1 ring-inset ring-[#F3E2C7]/60"
            />
          </div>

          <figcaption className="flex flex-col items-center gap-1 px-2">
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.18,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[22px] sm:text-[24px] leading-[28px] font-semibold italic text-[#2D1810]"
            >
              {photo3.caption}
            </motion.span>
            <motion.span
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                delay: prefersReducedMotion ? 0 : 0.3,
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: REVEAL_EASE,
              }}
              className="font-display text-[15.5px] sm:text-[17px] leading-[22px] text-[#61412B]"
            >
              {photo3.detail}
            </motion.span>
          </figcaption>
        </motion.figure>

        {/* Subtle P & P editorial divider */}
        <div aria-hidden="true" className="relative z-10 flex items-center gap-3 shrink-0">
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
