import { WEDDING_IMAGES } from '../data/weddingData';
import { extractHollowArchPng } from './hollowArchPng';

// Keep references to decoded Image objects so mobile browsers retain GPU-ready bitmaps
const decodedImageCache: HTMLImageElement[] = [];

export const SANDSTONE_PILLAR_CUTOUT_OPTIONS = {
  seedXRatio: 0.5,
  seedYRatio: 0.65,
  tolerance: 38,
  alsoClearOuterWhite: true,
} as const;

export const PALACE_FACADE_CUTOUT_OPTIONS = {
  seedXRatio: 0.5,
  seedYRatio: 0.62,
  tolerance: 34,
  bounds: {
    minXRatio: 0.24,
    maxXRatio: 0.76,
    minYRatio: 0.36,
    maxYRatio: 0.88,
  },
} as const;

// Priority-ordered list of every active image URL used across the invitation
export const CRITICAL_INVITATION_IMAGES: readonly string[] = [
  // 1. Peacock Doors, Archway Frame & 3D Corridor Pillars (highest priority)
  WEDDING_IMAGES.carvedDoors,
  WEDDING_IMAGES.palaceFacade,
  WEDDING_IMAGES.templePillarCorridor,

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
      if (img.complete && img.naturalWidth > 0 && typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    };

    img.onload = handleLoaded;
    img.onerror = finish;
    img.src = url;

    // Handle images already served instantaneously from memory cache
    if (img.complete && img.naturalWidth > 0) {
      handleLoaded();
    }
  });
}

export interface PreloadOptions {
  minDisplayMs?: number;
  maxTimeoutMs?: number;
  onProgress?: (percent: number) => void;
}

const ENTRANCE_PRIORITY_URLS = new Set<string>([
  WEDDING_IMAGES.palaceFacade,
  WEDDING_IMAGES.carvedDoors,
  WEDDING_IMAGES.templePillarCorridor,
  WEDDING_IMAGES.heroRoyalArchway,
  WEDDING_IMAGES.heroElephantsLotus,
]);

/**
 * Preloads web fonts (`document.fonts.ready`) and eagerly loads + GPU-decodes
 * entrance assets first (Peacock Archway, Carved Doors, Corridor & Hero) followed
 * by pre-decoded hollow cutouts and remaining slideshow images, enforcing a 1.2s
 * minimum display window and a 5.0s network safety timeout.
 */
export function preloadInvitationAssets({
  minDisplayMs = 1200,
  maxTimeoutMs = 2500,
  onProgress,
}: PreloadOptions = {}): { promise: Promise<void>; cancel: () => void } {
  let cancelled = false;
  let safetyTimerId = 0;
  let minTimerId = 0;

  const uniqueUrls = Array.from(new Set(CRITICAL_INVITATION_IMAGES));
  const tier1Urls = uniqueUrls.filter((u) => ENTRANCE_PRIORITY_URLS.has(u));
  const tier2Urls = uniqueUrls.filter((u) => !ENTRANCE_PRIORITY_URLS.has(u));
  const totalSteps = tier1Urls.length + 1; // Tier 1 entrance assets + web fonts
  let completedSteps = 0;

  const reportProgress = (forceFull = false) => {
    if (cancelled || !onProgress) return;
    if (forceFull) {
      onProgress(100);
      return;
    }
    const pct = Math.min(96, Math.round((completedSteps / totalSteps) * 100));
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

    // Hard 2.5s safety cap so mobile browsers transition smoothly without hanging
    safetyTimerId = window.setTimeout(() => {
      finishAll();
    }, maxTimeoutMs);

    const fontsPromise: Promise<void> =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(markStepDone).catch(markStepDone)
        : Promise.resolve().then(markStepDone);

    // Download & decode Tier 1 (Peacock Archway, Carved Doors, Corridor Pillars & Hero) first
    const tier1Promise = Promise.all(
      tier1Urls.map((url) => preloadAndDecodeImage(url).then(markStepDone))
    ).then(() => {
      if (cancelled) return;
      // Warm hollow cutouts and secondary slideshow images asynchronously in the background
      void extractHollowArchPng(
        WEDDING_IMAGES.palaceFacade,
        PALACE_FACADE_CUTOUT_OPTIONS
      )
        .then((cutoutUrl) => preloadAndDecodeImage(cutoutUrl))
        .catch(() => {});

      void extractHollowArchPng(
        WEDDING_IMAGES.sandstoneArch,
        SANDSTONE_PILLAR_CUTOUT_OPTIONS
      )
        .then((cutoutUrl) => preloadAndDecodeImage(cutoutUrl))
        .catch(() => {});

      window.setTimeout(() => {
        if (cancelled) return;
        tier2Urls.forEach((url) => {
          void preloadAndDecodeImage(url);
        });
      }, 100);
    });

    void Promise.all([fontsPromise, tier1Promise, minDelayPromise]).then(() => {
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
