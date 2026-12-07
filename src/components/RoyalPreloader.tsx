import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface RoyalPreloaderProps {
  visible: boolean;
  progress: number;
}

const PETAL_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function RoyalPreloader({ visible, progress }: RoyalPreloaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="royal-preloader"
          role="status"
          aria-live="polite"
          aria-label="Preparing your wedding invitation"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.2 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0 z-50 h-full w-full flex flex-col items-center justify-center px-6 select-none overflow-hidden"
          style={{
            backgroundColor: '#F5EBD6',
            backgroundImage:
              'radial-gradient(circle at center, rgba(212, 175, 55, 0.16) 0%, transparent 70%)',
          }}
        >
          {/* Delicate inner antique-gold hairline border framing the curtain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3.5 rounded-2xl border border-[#C6923A]/30"
          />

          <div className="relative z-10 flex flex-col items-center text-center gap-4">
            {/* Rotating Antique-Gold Filigree Lotus/Mandala Ring + Glowing Golden Om Emblem */}
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
              {/* Soft golden radial aura behind crest */}
              <div
                aria-hidden="true"
                className="absolute inset-1 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(212,175,55,0.28) 0%, rgba(198,146,58,0.08) 54%, transparent 76%)',
                }}
              />

              {/* Smooth 360deg rotating antique-gold lotus mandala halo */}
              <svg
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
                className={`absolute inset-0 w-full h-full gpu-layer ${
                  prefersReducedMotion ? '' : 'animate-emblem-slow-spin'
                }`}
              >
                <defs>
                  <linearGradient
                    id="preloaderGoldRing"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#9A6B26" />
                    <stop offset="50%" stopColor="#D4AF37" />
                    <stop offset="100%" stopColor="#8A5A2B" />
                  </linearGradient>
                </defs>

                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  stroke="url(#preloaderGoldRing)"
                  strokeWidth="0.9"
                  strokeDasharray="2.5 3.5"
                  opacity="0.82"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  stroke="url(#preloaderGoldRing)"
                  strokeWidth="1.1"
                  opacity="0.92"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="31"
                  stroke="url(#preloaderGoldRing)"
                  strokeWidth="0.8"
                  opacity="0.7"
                />

                {PETAL_ANGLES.map((angle) => (
                  <g key={angle} transform={`rotate(${angle} 60 60)`}>
                    <path
                      d="M60 12 C63 17 64 22 60 27 C56 22 57 17 60 12 Z"
                      stroke="url(#preloaderGoldRing)"
                      strokeWidth="0.95"
                      fill="rgba(212, 175, 55, 0.14)"
                    />
                    <circle cx="60" cy="8" r="1.25" fill="#B57E28" opacity="0.9" />
                  </g>
                ))}
              </svg>

              {/* Glowing Golden Sacred ॐ Emblem at Center */}
              <span
                aria-hidden="true"
                className="relative z-10 font-kannada text-[30px] sm:text-[34px] leading-none font-semibold text-[#9A651E] drop-shadow-[0_0_12px_rgba(212,175,55,0.6)]"
              >
                ॐ
              </span>
            </div>

            {/* Kannada Blessing */}
            <p
              lang="kn"
              className="font-kannada text-[14px] sm:text-[15.5px] leading-snug tracking-[0.06em] font-medium text-[#8A5A2B]"
            >
              || ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ||
            </p>

            {/* Couple Title */}
            <h1 className="font-royal text-[22px] sm:text-[25px] leading-tight tracking-[0.18em] pl-[0.18em] font-semibold uppercase text-[#7E2B18]">
              POOJA &amp; PRASHAD
            </h1>

            {/* Subtle ornamental gold divider */}
            <div aria-hidden="true" className="flex items-center gap-2.5 my-0.5">
              <span className="w-8 h-px bg-gradient-to-r from-transparent via-[#C6923A] to-[#9A6B26]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#9A6B26]" />
              <span className="w-8 h-px bg-gradient-to-l from-transparent via-[#C6923A] to-[#9A6B26]" />
            </div>

            {/* Sleek Hairline Antique-Gold Progress Bar & Status Label */}
            <div className="flex flex-col items-center gap-2.5 pt-1">
              <div className="h-[2px] w-48 bg-[#C6923A]/25 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#9A6B26] rounded-full transition-[width] duration-300 ease-out"
                  style={{ width: `${clampedProgress}%` }}
                />
              </div>

              <span className="font-royal text-[10px] leading-none tracking-[0.22em] pl-[0.22em] uppercase text-[#6E4720] font-medium">
                PREPARING YOUR INVITATION...
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
