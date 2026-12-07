// Client-side hollow-center alpha cutout utility for hand-painted watercolor arches & doorways.
// Uses a fast BFS flood-fill from the interior seed pixel so the solid sandstone/peacock artwork
// stays 100% opaque while the hollow center doorway/archway becomes true alpha=0 transparent PNG.

interface CutoutOptions {
  seedXRatio: number;
  seedYRatio: number;
  tolerance: number;
  bounds?: {
    minXRatio: number;
    maxXRatio: number;
    minYRatio: number;
    maxYRatio: number;
  };
  alsoClearOuterWhite?: boolean;
}

const cache = new Map<string, Promise<string>>();

export function extractHollowArchPng(
  src: string,
  options: CutoutOptions
): Promise<string> {
  const key = `${src}|${JSON.stringify(options)}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const minX = options.bounds ? Math.floor(w * options.bounds.minXRatio) : 0;
        const maxX = options.bounds ? Math.ceil(w * options.bounds.maxXRatio) : w - 1;
        const minY = options.bounds ? Math.floor(h * options.bounds.minYRatio) : 0;
        const maxY = options.bounds ? Math.ceil(h * options.bounds.maxYRatio) : h - 1;

        const seedX = Math.max(minX, Math.min(maxX, Math.floor(w * options.seedXRatio)));
        const seedY = Math.max(minY, Math.min(maxY, Math.floor(h * options.seedYRatio)));
        const seedOffset = (seedY * w + seedX) * 4;
        const sr = data[seedOffset];
        const sg = data[seedOffset + 1];
        const sb = data[seedOffset + 2];

        const tolSq = options.tolerance * options.tolerance * 3;
        const visited = new Uint8Array(w * h);
        const cleared = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueueIfMatch = (x: number, y: number, tr: number, tg: number, tb: number, tSq: number) => {
          if (x < minX || x > maxX || y < minY || y > maxY) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          const o = idx * 4;
          const dr = data[o] - tr;
          const dg = data[o + 1] - tg;
          const db = data[o + 2] - tb;
          if (dr * dr + dg * dg + db * db <= tSq) {
            visited[idx] = 1;
            cleared[idx] = 1;
            queue[tail++] = idx;
          }
        };

        enqueueIfMatch(seedX, seedY, sr, sg, sb, tolSq);

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          enqueueIfMatch(x + 1, y, sr, sg, sb, tolSq);
          enqueueIfMatch(x - 1, y, sr, sg, sb, tolSq);
          enqueueIfMatch(x, y + 1, sr, sg, sb, tolSq);
          enqueueIfMatch(x, y - 1, sr, sg, sb, tolSq);
        }

        // Optional: also flood-clear thin pure white outer margins from corners
        if (options.alsoClearOuterWhite) {
          const edgeTolSq = 28 * 28 * 3;
          const corners: Array<[number, number]> = [
            [1, 1],
            [w - 2, 1],
            [1, h - 2],
            [w - 2, h - 2],
          ];
          head = 0;
          tail = 0;
          for (const [cx, cy] of corners) {
            const co = (cy * w + cx) * 4;
            if (data[co] > 235 && data[co + 1] > 235 && data[co + 2] > 235) {
              enqueueIfMatch(cx, cy, 255, 255, 255, edgeTolSq);
            }
          }
          while (head < tail) {
            const idx = queue[head++];
            const x = idx % w;
            const y = (idx - x) / w;
            enqueueIfMatch(x + 1, y, 255, 255, 255, edgeTolSq);
            enqueueIfMatch(x - 1, y, 255, 255, 255, edgeTolSq);
            enqueueIfMatch(x, y + 1, 255, 255, 255, edgeTolSq);
            enqueueIfMatch(x, y - 1, 255, 255, 255, edgeTolSq);
          }
        }

        // Apply alpha=0 to cleared pixels + soft 1px anti-aliased fringe feathering
        for (let i = 0; i < w * h; i += 1) {
          if (cleared[i]) {
            data[i * 4 + 3] = 0;
          }
        }

        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const i = y * w + x;
            if (cleared[i]) continue;
            const neighborsCleared =
              cleared[i - 1] + cleared[i + 1] + cleared[i - w] + cleared[i + w];
            if (neighborsCleared > 0) {
              const o = i * 4;
              const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
              if (lum > 205) {
                data[o + 3] = Math.round(data[o + 3] * (1 - neighborsCleared * 0.18));
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            resolve(blob ? URL.createObjectURL(blob) : src);
          }, 'image/png');
        } else {
          resolve(canvas.toDataURL('image/png'));
        }
      } catch {
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
    img.src = src;
  });

  cache.set(key, task);
  return task;
}

// Flood-fills connected pure/near-white background pixels starting from all outer edges
// so hanging lanterns, chains, garlands, and foliage float with true alpha=0 transparency.
export function extractWhiteBgPng(
  src: string,
  tolerance = 34,
  clearEnclosedPureWhite = false,
  enclosedThreshold = 238,
  enclosedMaxSat = 18
): Promise<string> {
  const key = `whitebg|${src}|${tolerance}|${clearEnclosedPureWhite}|${enclosedThreshold}|${enclosedMaxSat}`;
  const existing = cache.get(key);
  if (existing) return existing;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const tolSq = tolerance * tolerance * 3;
        const visited = new Uint8Array(w * h);
        const cleared = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const trySeed = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const idx = y * w + x;
          if (visited[idx]) return;
          const o = idx * 4;
          const dr = 255 - data[o];
          const dg = 255 - data[o + 1];
          const db = 255 - data[o + 2];
          if (dr * dr + dg * dg + db * db <= tolSq) {
            visited[idx] = 1;
            cleared[idx] = 1;
            queue[tail++] = idx;
          }
        };

        // Seed all 4 outer borders so background between hanging chains & leaves is completely cleared
        for (let x = 0; x < w; x += 1) {
          trySeed(x, 0);
          trySeed(x, h - 1);
        }
        for (let y = 0; y < h; y += 1) {
          trySeed(0, y);
          trySeed(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          trySeed(x + 1, y);
          trySeed(x - 1, y);
          trySeed(x, y + 1);
          trySeed(x, y - 1);
        }

        // Optional: also clear enclosed near-white gaps trapped between overlapping elements
        if (clearEnclosedPureWhite) {
          for (let i = 0; i < w * h; i += 1) {
            if (cleared[i]) continue;
            const o = i * 4;
            const r = data[o];
            const g = data[o + 1];
            const b = data[o + 2];
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            if (
              r > enclosedThreshold &&
              g > enclosedThreshold &&
              b > enclosedThreshold &&
              sat < enclosedMaxSat
            ) {
              cleared[i] = 1;
            }
          }
        }

        for (let i = 0; i < w * h; i += 1) {
          if (cleared[i]) {
            data[i * 4 + 3] = 0;
          }
        }

        // Soft 1px anti-aliased fringe smoothing on bright white-edge pixels
        for (let y = 1; y < h - 1; y += 1) {
          for (let x = 1; x < w - 1; x += 1) {
            const i = y * w + x;
            if (cleared[i]) continue;
            const neighborsCleared =
              cleared[i - 1] + cleared[i + 1] + cleared[i - w] + cleared[i + w];
            if (neighborsCleared > 0) {
              const o = i * 4;
              const lum = (data[o] + data[o + 1] + data[o + 2]) / 3;
              const sat =
                Math.max(data[o], data[o + 1], data[o + 2]) -
                Math.min(data[o], data[o + 1], data[o + 2]);
              if (lum > 195 && sat < 45) {
                data[o + 3] = Math.round(data[o + 3] * (1 - neighborsCleared * 0.22));
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            resolve(blob ? URL.createObjectURL(blob) : src);
          }, 'image/png');
        } else {
          resolve(canvas.toDataURL('image/png'));
        }
      } catch {
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
    img.src = src;
  });

  cache.set(key, task);
  return task;
}
