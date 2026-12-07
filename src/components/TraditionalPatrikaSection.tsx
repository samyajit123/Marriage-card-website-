import { RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { WEDDING_IMAGES } from '../data/weddingData';
import { useInViewVisible } from '../hooks/useInViewVisible';
import { playPaperTurnSound } from '../utils/soundEffects';

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// 10 delicate golden dust motes drifting around the margins of the Wedding Patrika
const PATRIKA_DUST_MOTES = [
  { id: 1, left: '6%', top: '16%', size: 4.5, dur: '6.8s', delay: '-1.2s', dx: '8px', dy: '-14px' },
  { id: 2, left: '92%', top: '20%', size: 5.5, dur: '7.6s', delay: '-3.4s', dx: '-9px', dy: '-18px' },
  { id: 3, left: '4%', top: '44%', size: 4, dur: '8.2s', delay: '-5.1s', dx: '10px', dy: '-16px' },
  { id: 4, left: '95%', top: '50%', size: 5, dur: '7.1s', delay: '-2.3s', dx: '-8px', dy: '-15px' },
  { id: 5, left: '8%', top: '76%', size: 5.5, dur: '8.8s', delay: '-4.2s', dx: '7px', dy: '-20px' },
  { id: 6, left: '91%', top: '80%', size: 4.5, dur: '6.5s', delay: '-0.8s', dx: '-10px', dy: '-14px' },
  { id: 7, left: '22%', top: '10%', size: 3.5, dur: '7.9s', delay: '-6.0s', dx: '6px', dy: '-12px' },
  { id: 8, left: '78%', top: '11%', size: 4, dur: '8.4s', delay: '-2.7s', dx: '-6px', dy: '-14px' },
  { id: 9, left: '16%', top: '91%', size: 4, dur: '7.3s', delay: '-4.9s', dx: '8px', dy: '-16px' },
  { id: 10, left: '83%', top: '90%', size: 5, dur: '8.0s', delay: '-1.9s', dx: '-8px', dy: '-16px' },
] as const;

interface PageLeafProps {
  children: React.ReactNode;
  backContent?: React.ReactNode;
  pageNumber: number;
  isFlipped: boolean;
  zIndex: number;
}

function PageLeaf({
  children,
  backContent,
  pageNumber,
  isFlipped,
  zIndex,
}: PageLeafProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      animate={{
        rotateY: prefersReducedMotion ? 0 : isFlipped ? -180 : 0,
        opacity: prefersReducedMotion && isFlipped ? 0 : 1,
      }}
      transition={{
        duration: prefersReducedMotion ? 0.3 : 0.9,
        ease: LUXURY_EASE,
      }}
      style={{
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        zIndex: isFlipped ? 10 + pageNumber : zIndex,
      }}
      className="absolute inset-0 w-full h-full will-change-transform"
    >
      {/* Front Face of the Leaf */}
      <div
        style={{ backfaceVisibility: 'hidden' }}
        className="absolute inset-0 w-full h-full patrika-paper-surface patrika-page-bevel patrika-gold-border rounded-r-lg sm:rounded-r-xl overflow-hidden shadow-[2px_6px_22px_rgba(74,38,14,0.22)]"
      >
        {children}

        {/* Realistic Vertical Spine Crease Shadow along the left fold */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-16 patrika-spine-shadow z-20"
        />

        {/* Soft Dynamic Spine Shadow & Light Curl Gradient During Page Turns */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: isFlipped ? [0, 0.56, 0.14] : [0.32, 0.12, 0],
          }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#3B1E0A]/55 via-[#5C3114]/22 to-transparent z-30"
        />
      </div>

      {/* Back Face of the Leaf (shown when turned -180deg) */}
      <div
        style={{
          backfaceVisibility: 'hidden',
          transform: 'rotateY(180deg)',
        }}
        className="absolute inset-0 w-full h-full patrika-paper-surface patrika-page-bevel patrika-gold-border rounded-l-lg sm:rounded-l-xl overflow-hidden shadow-[-2px_6px_22px_rgba(74,38,14,0.22)]"
      >
        {backContent ?? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none">
            <div className="w-16 h-16 rounded-full border border-[#C6923A]/55 flex items-center justify-center opacity-40">
              <span className="font-kannada text-[22px] text-[#8C5C1C]">卐</span>
            </div>
            <p className="font-display italic text-[14px] text-[#8C5C1C]/60 mt-3">
              ಶ್ರೀ ಯಲ್ಲಮ್ಮ ದೇವಿ ಪ್ರಸನ್ನ
            </p>
          </div>
        )}

        {/* Spine shadow along the right fold for the back face */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-16 bg-gradient-to-l from-[#4A260E]/35 via-transparent to-transparent z-20"
        />
      </div>
    </motion.div>
  );
}

interface TraditionalPatrikaSectionProps {
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onUserInteraction?: () => void;
  frameRef?: React.Ref<HTMLElement>;
}

export function TraditionalPatrikaSection({
  currentPage: controlledPage,
  onPageChange,
  onUserInteraction,
  frameRef,
}: TraditionalPatrikaSectionProps = {}) {
  const prefersReducedMotion = useReducedMotion();
  const { ref: mergedFrameRef, isVisible } = useInViewVisible<HTMLElement>(
    frameRef,
    0.2,
    false
  );
  const [internalPage, setInternalPage] = useState(0); // 0 = Cover (Page 1), 1 = Main Invitation (Page 2), 2 = Family & Blessings (Page 3)
  const currentPage = controlledPage ?? internalPage;
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxTab, setLightboxTab] = useState<'cover' | 'main' | 'family' | 'spread'>('cover');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPos, setPanPos] = useState({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const bookRef = useRef<HTMLDivElement | null>(null);
  const gestureStartRef = useRef<{ x: number; y: number; type: 'touch' | 'mouse' } | null>(null);
  const lastTouchTimeRef = useRef(0);
  const currentPageRef = useRef(currentPage);

  useEffect(() => {
    currentPageRef.current = currentPage;
  }, [currentPage]);

  const totalPages = 3;

  const setPage = (nextPage: number) => {
    onUserInteraction?.();
    if (nextPage === currentPageRef.current || nextPage < 0 || nextPage >= totalPages) return;
    playPaperTurnSound();
    if (onPageChange) {
      onPageChange(nextPage);
    } else {
      setInternalPage(nextPage);
    }
  };

  const handleNext = () => {
    onUserInteraction?.();
    if (currentPageRef.current < totalPages - 1) {
      setPage(currentPageRef.current + 1);
    }
  };

  const handlePrev = () => {
    onUserInteraction?.();
    if (currentPageRef.current > 0) {
      setPage(currentPageRef.current - 1);
    }
  };

  const completeBookGesture = (endX: number, endY: number) => {
    const start = gestureStartRef.current;
    if (!start) return;
    gestureStartRef.current = null;

    const deltaX = endX - start.x;
    const deltaY = endY - start.y;
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);
    const distance = Math.hypot(deltaX, deltaY);

    onUserInteraction?.();

    // Horizontal swipe / drag: only intercept when clearly more horizontal than vertical
    // so vertical scrolling up/down the invitation stays effortless on touchscreens.
    if (absX > 35 && absX > absY * 1.2) {
      if (deltaX < -35) {
        handleNext();
      } else if (deltaX > 35) {
        handlePrev();
      }
      return;
    }

    // Simple tap / click (< 10px movement): right side flips forward, left spine side flips backward
    if (distance < 10) {
      const rect = bookRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0) {
        const relativeX = endX - rect.left;
        if (relativeX < rect.width * 0.4) {
          handlePrev();
        } else {
          handleNext();
        }
      } else {
        handleNext();
      }
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  // Touch swipe & tap support
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    lastTouchTimeRef.current = Date.now();
    gestureStartRef.current = { x: touch.clientX, y: touch.clientY, type: 'touch' };
    onUserInteraction?.();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    lastTouchTimeRef.current = Date.now();
    if (gestureStartRef.current?.type !== 'touch') return;
    const touch = e.changedTouches[0];
    if (!touch) {
      gestureStartRef.current = null;
      return;
    }
    completeBookGesture(touch.clientX, touch.clientY);
  };

  const handleTouchCancel = () => {
    if (gestureStartRef.current?.type === 'touch') {
      gestureStartRef.current = null;
    }
  };

  // Desktop mouse drag & click support (ignores synthetic mouse events right after touch)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || Date.now() - lastTouchTimeRef.current < 650) return;
    gestureStartRef.current = { x: e.clientX, y: e.clientY, type: 'mouse' };
    onUserInteraction?.();
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (Date.now() - lastTouchTimeRef.current < 650) return;
    if (gestureStartRef.current?.type !== 'mouse') return;
    completeBookGesture(e.clientX, e.clientY);
  };

  const completeBookGestureRef = useRef(completeBookGesture);
  completeBookGestureRef.current = completeBookGesture;

  // Complete a desktop drag even if the user releases the mouse button outside the book frame
  useEffect(() => {
    const onWindowMouseUp = (e: MouseEvent) => {
      if (Date.now() - lastTouchTimeRef.current < 650) return;
      if (gestureStartRef.current?.type !== 'mouse') return;
      completeBookGestureRef.current(e.clientX, e.clientY);
    };
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => window.removeEventListener('mouseup', onWindowMouseUp);
  }, []);

  // Lightbox key controls & scroll locking
  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLightboxOpen]);

  const handleOpenLightbox = (tab?: 'cover' | 'main' | 'family' | 'spread') => {
    if (tab) {
      setLightboxTab(tab);
    } else if (currentPage === 0) {
      setLightboxTab('cover');
    } else if (currentPage === 1) {
      setLightboxTab('main');
    } else {
      setLightboxTab('family');
    }
    setZoomLevel(1);
    setPanPos({ x: 0, y: 0 });
    setIsLightboxOpen(true);
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(3, +(z + 0.35).toFixed(2)));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.9, +(z - 0.35).toFixed(2)));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setPanPos({ x: 0, y: 0 });
  };

  return (
    <section
      ref={mergedFrameRef}
      id="patrika"
      aria-labelledby="patrika-heading"
      className={`relative h-[var(--frame-h)] min-h-[var(--frame-h)] shrink-0 w-full flex flex-col items-center justify-between overflow-hidden px-2.5 pt-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] paper-texture-parchment border-b border-[#C6923A]/35 snap-start ${
        !isVisible ? 'section-anim-paused' : ''
      }`}
    >
      {/* Subtle floating golden dust motes drifting around the Wedding Patrika */}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          {PATRIKA_DUST_MOTES.map((mote) => {
            const style = {
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              '--dust-dur': mote.dur,
              '--dust-delay': mote.delay,
              '--dust-dx': mote.dx,
              '--dust-dy': mote.dy,
            } as CSSProperties;
            return <span key={mote.id} style={style} className="patrika-gold-dust" />;
          })}
        </div>
      )}

      {/* Compact Royal Section Header */}
      <header className="relative z-10 flex flex-col items-center text-center gap-0.5 max-w-lg shrink-0">
        <span className="font-kannada text-[11.5px] sm:text-[13px] leading-none tracking-[0.2em] font-semibold text-[#8C5C1C] uppercase">
          ಲಗ್ನ ಪತ್ರಿಕೆ
        </span>

        <h2
          id="patrika-heading"
          className="font-royal text-[22px] sm:text-[30px] leading-[1.15] tracking-[0.14em] font-semibold text-[#2D1810] uppercase text-balance"
        >
          THE WEDDING PATRIKA
        </h2>

        <p className="font-script text-[22px] sm:text-[27px] leading-[1.15] text-[#B84A1C]">
          Turn the pages of our traditional invitation
        </p>

        {/* Antique Gold Filigree Divider */}
        <div aria-hidden="true" className="flex items-center justify-center gap-3 w-full max-w-[180px] mt-0.5">
          <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C6923A] to-[#C6923A]" />
          <span className="w-1.5 h-1.5 rotate-45 border border-[#C6923A] bg-[#B84A1C]" />
          <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C6923A] to-[#C6923A]" />
        </div>
      </header>

      {/* 3D INTERACTIVE FLIPBOOK STAGE — Full-height flex-1 container with zero bottom clipping */}
      <div className="flex-1 w-full min-h-0 my-2 flex items-center justify-center">
        {/* Book Container spans full frame cleanly while keeping bottom ornate borders 100% visible */}
        <div
          ref={bookRef}
          role="region"
          aria-label={`Wedding Patrika page ${currentPage + 1} of ${totalPages}`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onDragStart={(e) => e.preventDefault()}
          style={{ perspective: '1600px' }}
          className="relative w-full h-full max-h-full max-w-[460px] [perspective:1600px] touch-pan-y select-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6923A] rounded-r-lg sm:rounded-r-xl"
        >
          {/* Subtle Outer Book Shadow / Stack Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-r-lg sm:rounded-r-xl shadow-[8px_16px_36px_rgba(74,38,14,0.32)]"
          />

          {/* BASE LAYER: Page 3 (Family & Blessings — Left half of Image 2) */}
          <div className="absolute inset-0 w-full h-full patrika-paper-surface patrika-page-bevel patrika-gold-border rounded-r-lg sm:rounded-r-xl overflow-hidden z-10">
            <div className="relative w-full h-full p-1.5 sm:p-2 flex items-center justify-center overflow-hidden [container-type:size]">
              <div className="relative overflow-hidden w-[min(100cqw,calc(100cqh*800/1062))] h-[min(100cqh,calc(100cqw*1062/800))]">
                <img
                  src={WEDDING_IMAGES.patrikaSpread}
                  alt="Kannada Wedding Invitation - Family names and elders' blessings"
                  draggable={false}
                  className="absolute inset-y-0 left-0 w-[200%] max-w-none h-full object-fill patrika-ink-filter pointer-events-none"
                />
              </div>
            </div>
            {/* Spine Crease Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-16 patrika-spine-shadow z-20"
            />
          </div>

          {/* LEAF 2: Page 2 (Main Invitation — Right half of Image 2) */}
          <PageLeaf
            pageNumber={2}
            isFlipped={currentPage >= 2}
            zIndex={20}
            backContent={
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none opacity-45">
                <span className="font-kannada text-[24px] text-[#8C5C1C]">|| ಶುಭಮಸ್ತು ||</span>
                <p className="font-display italic text-[14px] text-[#8C5C1C] mt-2">
                  Pooja &amp; Prashad
                </p>
              </div>
            }
          >
            <div className="relative w-full h-full p-1.5 sm:p-2 flex items-center justify-center overflow-hidden [container-type:size]">
              <div className="relative overflow-hidden w-[min(100cqw,calc(100cqh*800/1062))] h-[min(100cqh,calc(100cqw*1062/800))]">
                <img
                  src={WEDDING_IMAGES.patrikaSpread}
                  alt="Kannada Wedding Invitation - Pooja and Prashad ceremony details"
                  draggable={false}
                  className="absolute inset-y-0 right-0 w-[200%] max-w-none h-full object-fill patrika-ink-filter pointer-events-none"
                />
              </div>
            </div>
          </PageLeaf>

          {/* LEAF 1: Page 1 (Front Cover — Image 1) */}
          <PageLeaf
            pageNumber={1}
            isFlipped={currentPage >= 1}
            zIndex={30}
            backContent={
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center select-none opacity-40">
                <span className="font-kannada text-[22px] text-[#8C5C1C]">卐</span>
                <p className="font-display italic text-[14px] text-[#8C5C1C] mt-2">
                  ಯಂಕಂಚಿ ಬಂಧುಗಳ ವಿವಾಹ ಆಮಂತ್ರಣ
                </p>
              </div>
            }
          >
            <div className="relative w-full h-full overflow-hidden p-1.5 sm:p-2 flex items-center justify-center [container-type:size]">
              <div className="relative w-[min(100cqw,calc(100cqh*1243/1600))] h-[min(100cqh,calc(100cqw*1600/1243))]">
                <img
                  src={WEDDING_IMAGES.patrikaCover}
                  alt="Traditional Kannada Wedding Invitation Cover - Yankanchi Bandhugala Vivaha Aamantrana"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain patrika-ink-filter pointer-events-none"
                />

                {/* Soft feathered parchment patch erasing all 4 border lines of the empty top-left box */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[0.5%] -left-[0.5%] w-[27.8%] h-[27.8%] patrika-cover-patch"
                />

                {/* Matching traditional South Indian Lord Ganesha woodcut emblem blended as letterpress ink */}
                <img
                  src={WEDDING_IMAGES.patrikaGanesha}
                  alt="Traditional South Indian engraving of Lord Ganesha"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="pointer-events-none absolute top-[3.6%] left-[3.6%] w-[20.8%] aspect-square object-contain patrika-ganesha-ink"
                />
              </div>
            </div>
          </PageLeaf>
        </div>
      </div>

      {/* Subtle Antique-Gold Page Indicator Dots & Micro-Hint directly beneath the book */}
      <div className="relative z-10 shrink-0 flex flex-col items-center justify-center gap-1 pt-0.5 select-none">
        <div
          role="tablist"
          aria-label="Patrika pages"
          className="flex items-center justify-center gap-1.5"
        >
          {[0, 1, 2].map((pageIdx) => {
            const isActive = currentPage === pageIdx;
            return (
              <button
                key={pageIdx}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View Patrika page ${pageIdx + 1} of ${totalPages}`}
                onClick={() => setPage(pageIdx)}
                className="p-1 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#9A6B26] rounded-full"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-5 h-1.5 bg-[#9A6B26]'
                      : 'w-1.5 h-1.5 bg-[#C6923A]/40 hover:bg-[#C6923A]/70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="font-royal text-[8.5px] leading-none tracking-[0.22em] pl-[0.22em] uppercase text-[#8A5A2B]/80">
          SWIPE OR TAP TO TURN PAGES
        </span>
      </div>

      {/* FULLSCREEN DARK-PARCHMENT LIGHTBOX WITH PINCH/ZOOM/PAN */}
      {isLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen traditional wedding card viewer"
          className="fixed inset-0 z-50 bg-[#1A0E08]/96 backdrop-blur-md flex flex-col justify-between overflow-hidden select-none"
        >
          {/* Top Control Bar */}
          <header className="w-full flex items-center justify-between gap-3 px-4 py-3 sm:px-6 bg-[#26150C]/85 border-b border-[#C6923A]/40 shrink-0">
            <div className="flex flex-col">
              <span className="font-kannada text-[11px] tracking-[0.12em] text-[#C6923A]">
                ಲಗ್ನ ಪತ್ರಿಕೆ
              </span>
              <span className="font-royal text-[13px] sm:text-[15px] tracking-[0.12em] text-[#FBF4E7] font-semibold">
                TRADITIONAL PATRIKA
              </span>
            </div>

            {/* Lightbox Page Selector Tabs */}
            <div
              role="tablist"
              className="hidden sm:flex items-center gap-1 rounded-full border border-[#C6923A]/50 bg-[#1A0E08]/80 p-1"
            >
              {[
                { key: 'cover' as const, label: 'Cover' },
                { key: 'main' as const, label: 'Main Card' },
                { key: 'family' as const, label: 'Family & Elders' },
                { key: 'spread' as const, label: 'Full Spread' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={lightboxTab === tab.key}
                  onClick={() => {
                    setLightboxTab(tab.key);
                    handleResetZoom();
                  }}
                  className={`min-h-[32px] rounded-full px-3 py-1 font-royal text-[10px] tracking-[0.14em] font-semibold uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    lightboxTab === tab.key
                      ? 'bg-[#B84A1C] text-[#FBF4E7]'
                      : 'text-[#E0CFB5] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Zoom Controls & Close Button */}
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-full border border-[#C6923A]/60 bg-[#1A0E08]/90 p-0.5">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="Zoom out"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF4E7] hover:bg-[#341B0E] transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="font-royal text-[10px] tracking-[0.1em] text-[#C6923A] px-2 tabular-nums">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#FBF4E7] hover:bg-[#341B0E] transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  aria-label="Reset zoom"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#C6923A] hover:bg-[#341B0E] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label="Close fullscreen card viewer"
                className="w-9 h-9 rounded-full border border-[#C6923A] bg-[#B84A1C] text-[#FBF4E7] flex items-center justify-center hover:bg-[#9A3B14] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Mobile Page Tab Pills */}
          <div className="sm:hidden flex items-center justify-center gap-1 px-3 py-2 bg-[#1A0E08]/95 border-b border-[#C6923A]/30 overflow-x-auto scrollbar-none">
            {[
              { key: 'cover' as const, label: 'Cover' },
              { key: 'main' as const, label: 'Main' },
              { key: 'family' as const, label: 'Family' },
              { key: 'spread' as const, label: 'Spread' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setLightboxTab(tab.key);
                  handleResetZoom();
                }}
                className={`min-h-[30px] rounded-full px-3 py-1 font-royal text-[9.5px] tracking-[0.14em] font-semibold uppercase transition-colors whitespace-nowrap shrink-0 ${
                  lightboxTab === tab.key
                    ? 'bg-[#B84A1C] text-[#FBF4E7]'
                    : 'text-[#E0CFB5] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Interactive Zoomable Viewport */}
          <div
            onMouseDown={(e) => {
              isDraggingRef.current = true;
              dragStartRef.current = { x: e.clientX - panPos.x, y: e.clientY - panPos.y };
            }}
            onMouseMove={(e) => {
              if (!isDraggingRef.current) return;
              setPanPos({
                x: e.clientX - dragStartRef.current.x,
                y: e.clientY - dragStartRef.current.y,
              });
            }}
            onMouseUp={() => {
              isDraggingRef.current = false;
            }}
            onMouseLeave={() => {
              isDraggingRef.current = false;
            }}
            className="flex-1 w-full h-full flex items-center justify-center p-3 sm:p-6 overflow-hidden cursor-grab active:cursor-grabbing"
          >
            <motion.div
              style={{
                scale: zoomLevel,
                x: panPos.x,
                y: panPos.y,
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 25 }}
              className={`relative patrika-paper-surface patrika-gold-border rounded-xl shadow-2xl p-2 sm:p-3 overflow-hidden ${
                lightboxTab === 'spread'
                  ? 'w-[94vw] max-w-[840px] aspect-[1600/1062]'
                  : 'w-[90vw] max-w-[460px] aspect-[3/4]'
              }`}
            >
              {lightboxTab === 'cover' && (
                <div className="w-full h-full overflow-hidden">
                  <img
                    src={WEDDING_IMAGES.patrikaCover}
                    alt="Traditional Kannada Wedding Invitation Cover"
                    className="w-full h-full object-contain patrika-ink-filter pointer-events-none"
                  />
                </div>
              )}

              {lightboxTab === 'main' && (
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    src={WEDDING_IMAGES.patrikaSpread}
                    alt="Main Pooja and Prasad Invitation Page"
                    className="absolute inset-y-0 right-0 w-[200%] max-w-none h-full object-cover object-right patrika-ink-filter pointer-events-none"
                  />
                </div>
              )}

              {lightboxTab === 'family' && (
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    src={WEDDING_IMAGES.patrikaSpread}
                    alt="Yankanchi Family and Elders Blessings Page"
                    className="absolute inset-y-0 left-0 w-[200%] max-w-none h-full object-cover object-left patrika-ink-filter pointer-events-none"
                  />
                </div>
              )}

              {lightboxTab === 'spread' && (
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    src={WEDDING_IMAGES.patrikaSpread}
                    alt="Full 2-Page Kannada Wedding Spread"
                    className="w-full h-full object-contain patrika-ink-filter pointer-events-none"
                  />
                </div>
              )}

              {/* Spine Crease on single pages in lightbox */}
              {lightboxTab !== 'spread' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-14 patrika-spine-shadow z-20"
                />
              )}
            </motion.div>
          </div>

          {/* Bottom Guidance Footer */}
          <footer className="w-full py-2.5 px-4 text-center bg-[#26150C]/85 border-t border-[#C6923A]/30 shrink-0">
            <span className="font-royal text-[10.5px] leading-tight tracking-[0.16em] uppercase text-[#C6923A]/90">
              Double-click or use buttons to zoom &bull; Drag to pan
            </span>
          </footer>
        </div>
      )}
    </section>
  );
}
