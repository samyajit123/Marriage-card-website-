import { WEDDING_IMAGES } from '../data/weddingData';

// Keep references to decoded Image objects so mobile browsers retain GPU-ready bitmaps
const decodedImageCache: HTMLImageElement[] = [];

// Priority-ordered list of every active image URL used across the invitation
export const CRITICAL_INVITATION_IMAGES: readonly string[] = [
  // 1. Peacock Doors, Archway Frame & 3D Corridor Pillars (highest priority)
  WEDDING_IMAGES.carvedDoors,
  WEDDING_IMAGES.palaceFacade,
  WEDDING_IMAGES.sandstoneArch,

  // 2. Section 1 — Royal Palace Archway Hero
  WEDDING_IMAGES.heroRoyalArchway,
  WEDDING_IMAGES.heroElephantsLotus,

  // 3. Section 2 — Parents' Hanging Garlands & Section 3 — Wedding Patrika
  WEDDING_IMAGES.toranGarland,
  WEDDING_IMAGES.patrikaCover,
  WEDDING_IMAGES.patrikaSpread,
  WEDDING_IMAGES.patrikaGanesha,

  // 4. Section 4A — Watercolor Couple Portrait
  WEDDING_IMAGES.heroWatercolorPortrait,

  // 5. Section 5 — Haldi, Bale Sastra & Muhurtham Ceremony Arches
  WEDDING_IMAGES.haldiArch,
  WEDDING_IMAGES.haldiToran,
  WEDDING_IMAGES.baleArch,
  WEDDING_IMAGES.baleFoliage,
  WEDDING_IMAGES.muhurthamArch,
  WEDDING_IMAGES.muhurthamFoliage,
  WEDDING_IMAGES.muhurthamLanterns,

  // 6. Section 6 — Moments Together Gallery
  WEDDING_IMAGES.momentLaughterWater,
  WEDDING_IMAGES.momentHeritageSteps,
  WEDDING_IMAGES.momentBoundByGrace,

  // 7. Section 7 — Finale Temple & Swaying Foliage Footer
  WEDDING_IMAGES.rsvpTempleFooter,
];

function preloadAndDecodeImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.loading = 'eager';
    img.decoding = 'sync';
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      decodedImageCache.push(img);
      resolve();
    };

    const handleLoaded = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onload = handleLoaded;
    img.onerror = finish;
    img.src = url;

    // Handle images already served instantaneously from memory cache
    if (img.complete) {
      handleLoaded();
    }
  });
}

export interface PreloadOptions {
  minDisplayMs?: number;
  maxTimeoutMs?: number;
  onProgress?: (percent: number) => void;
}

/**
 * Preloads web fonts (`document.fonts.ready`) and eagerly loads + GPU-decodes
 * every invitation image, reporting smooth 0 -> 100 progress while enforcing
 * both a minimum display window (1.2s) and a safety timeout fallback (5.0s).
 */
export function preloadInvitationAssets({
  minDisplayMs = 1200,
  maxTimeoutMs = 5000,
  onProgress,
}: PreloadOptions = {}): { promise: Promise<void>; cancel: () => void } {
  let cancelled = false;
  let safetyTimerId = 0;
  let minTimerId = 0;

  const uniqueUrls = Array.from(new Set(CRITICAL_INVITATION_IMAGES));
  const totalSteps = uniqueUrls.length + 1; // +1 for document.fonts.ready
  let completedSteps = 0;

  const reportProgress = (forceFull = false) => {
    if (cancelled || !onProgress) return;
    if (forceFull) {
      onProgress(100);
      return;
    }
    const pct = Math.min(99, Math.round((completedSteps / totalSteps) * 100));
    onProgress(pct);
  };

  const markStepDone = () => {
    completedSteps += 1;
    reportProgress(false);
  };

  const promise = new Promise<void>((resolve) => {
    let resolved = false;
    const finishAll = () => {
      if (resolved || cancelled) return;
      resolved = true;
      if (safetyTimerId) window.clearTimeout(safetyTimerId);
      if (minTimerId) window.clearTimeout(minTimerId);
      reportProgress(true);
      resolve();
    };

    const minDelayPromise = new Promise<void>((res) => {
      minTimerId = window.setTimeout(res, minDisplayMs);
    });

    // Hard 5.0s safety timeout so slow mobile networks never hang on the preloader
    safetyTimerId = window.setTimeout(() => {
      finishAll();
    }, maxTimeoutMs);

    const fontsPromise: Promise<void> =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(markStepDone).catch(markStepDone)
        : Promise.resolve().then(markStepDone);

    const imagePromises = uniqueUrls.map((url) =>
      preloadAndDecodeImage(url).then(markStepDone)
    );

    void Promise.all([fontsPromise, ...imagePromises, minDelayPromise]).then(() => {
      finishAll();
    });
  });

  const cancel = () => {
    cancelled = true;
    if (safetyTimerId) window.clearTimeout(safetyTimerId);
    if (minTimerId) window.clearTimeout(minTimerId);
  };

  return { promise, cancel };
}
