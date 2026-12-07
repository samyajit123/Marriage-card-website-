import { useEffect, useRef } from 'react';

interface SacredEmbersCanvasProps {
  active: boolean;
  emberCount?: number;
  petalCount?: number;
  className?: string;
}

interface Ember {
  x: number;
  y: number;
  startY: number;
  endY: number;
  radius: number;
  vx: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  flickerSpeed: number;
  maxAlpha: number;
  warmTint: number;
}

interface DriftingPetal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swayFreq: number;
  swayAmp: number;
  alpha: number;
  isMarigold: boolean;
}

function createEmber(width: number, height: number, prewarm: boolean): Ember {
  // Spawn right around the sacred Agni fire in the lower center of the courtyard
  const spreadX = Math.min(width * 0.17, 92);
  const startY = height * (0.76 + Math.random() * 0.08);
  const endY = height * (0.14 + Math.random() * 0.22);
  const progress = prewarm ? Math.random() : 0;

  return {
    x: width * 0.5 + (Math.random() - 0.5) * spreadX * (1 + progress * 1.3),
    y: startY - progress * (startY - endY),
    startY,
    endY,
    // Soft-focus 1.8px–3.4px warm golden embers
    radius: 0.9 + Math.random() * 0.85,
    vx: (Math.random() - 0.5) * 0.18,
    vy: -0.24 - Math.random() * 0.34,
    swayAmp: 0.18 + Math.random() * 0.28,
    swayFreq: 0.014 + Math.random() * 0.016,
    phase: Math.random() * Math.PI * 2,
    flickerSpeed: 0.045 + Math.random() * 0.045,
    maxAlpha: 0.65 + Math.random() * 0.32,
    warmTint: Math.random(),
  };
}

function createPetal(
  width: number,
  height: number,
  prewarm: boolean,
  index: number
): DriftingPetal {
  const fromLeft = index % 2 === 0;
  return {
    x: prewarm
      ? width * (0.1 + Math.random() * 0.8)
      : fromLeft
      ? -18 - Math.random() * 24
      : width + 18 + Math.random() * 24,
    y: prewarm
      ? height * (0.07 + Math.random() * 0.38)
      : height * (0.05 + Math.random() * 0.28),
    size: 5.5 + Math.random() * 3.6,
    vx: (fromLeft ? 1 : -1) * (0.34 + Math.random() * 0.26),
    vy: 0.08 + Math.random() * 0.14,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.016,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.018 + Math.random() * 0.016,
    swayPhase: Math.random() * Math.PI * 2,
    swayFreq: 0.013 + Math.random() * 0.012,
    swayAmp: 0.26 + Math.random() * 0.22,
    alpha: 0.5 + Math.random() * 0.26,
    isMarigold: index % 2 === 1,
  };
}

function drawEmber(ctx: CanvasRenderingContext2D, e: Ember, frame: number) {
  const travel = Math.max(1, e.startY - e.endY);
  const progress = Math.min(1, Math.max(0, (e.startY - e.y) / travel));

  // Smooth fade-in as ember rises from flame, graceful dissolve into the sunset sky
  const fadeIn = Math.min(1, progress / 0.14);
  const fadeOut = progress > 0.54 ? Math.max(0, 1 - (progress - 0.54) / 0.46) : 1;
  const flicker =
    0.58 + 0.42 * (0.5 + 0.5 * Math.sin(frame * e.flickerSpeed + e.phase));
  const alpha = e.maxAlpha * fadeIn * fadeOut * flicker;

  if (alpha <= 0.01) return;

  const haloR = e.radius * 2.8;
  const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, haloR);

  if (e.warmTint > 0.45) {
    // Bright soft-focus golden-amber spark
    grad.addColorStop(0, 'rgba(255, 246, 206, 0.98)');
    grad.addColorStop(0.4, 'rgba(248, 184, 68, 0.72)');
    grad.addColorStop(1, 'rgba(224, 118, 28, 0)');
  } else {
    // Deep warm ember orange-gold
    grad.addColorStop(0, 'rgba(255, 232, 174, 0.96)');
    grad.addColorStop(0.42, 'rgba(242, 146, 46, 0.72)');
    grad.addColorStop(1, 'rgba(196, 82, 20, 0)');
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(e.x, e.y, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 250, 228, 0.92)';
  ctx.beginPath();
  ctx.arc(e.x, e.y, Math.max(0.55, e.radius * 0.58), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  p: DriftingPetal,
  frame: number
) {
  const tumbleScale = 0.45 + 0.55 * Math.abs(Math.cos(frame * p.flipSpeed + p.flipPhase));
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot);
  ctx.scale(1, tumbleScale);
  ctx.globalAlpha = p.alpha;

  const grad = ctx.createRadialGradient(
    -p.size * 0.18,
    -p.size * 0.15,
    0.5,
    0,
    0,
    p.size
  );

  if (p.isMarigold) {
    // Soft saffron-marigold petal
    grad.addColorStop(0, 'rgba(255, 220, 122, 0.95)');
    grad.addColorStop(0.55, 'rgba(240, 162, 46, 0.86)');
    grad.addColorStop(1, 'rgba(208, 108, 24, 0.68)');
  } else {
    // Soft watercolor rose petal
    grad.addColorStop(0, 'rgba(252, 214, 216, 0.94)');
    grad.addColorStop(0.55, 'rgba(226, 134, 142, 0.85)');
    grad.addColorStop(1, 'rgba(184, 84, 96, 0.66)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -p.size);
  ctx.bezierCurveTo(
    p.size * 0.85,
    -p.size * 0.55,
    p.size * 0.75,
    p.size * 0.6,
    0,
    p.size * 0.9
  );
  ctx.bezierCurveTo(
    -p.size * 0.75,
    p.size * 0.6,
    -p.size * 0.85,
    -p.size * 0.55,
    0,
    -p.size
  );
  ctx.fill();
  ctx.restore();
}

export function SacredEmbersCanvas({
  active,
  emberCount = 16,
  petalCount = 5,
  className = 'pointer-events-none absolute inset-0 z-10 h-full w-full',
}: SacredEmbersCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = Array.from({ length: emberCount }, () =>
      createEmber(width, height, true)
    );
    const petals: DriftingPetal[] = Array.from({ length: petalCount }, (_, i) =>
      createPetal(width, height, true, i)
    );

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      embers.forEach((e) => drawEmber(ctx, e, 12));
      petals.forEach((p) => drawPetal(ctx, p, 12));
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < embers.length; i += 1) {
        const e = embers[i];
        e.x += e.vx + Math.sin(frame * e.swayFreq + e.phase) * e.swayAmp;
        e.y += e.vy;

        if (e.y <= e.endY) {
          embers[i] = createEmber(width, height, false);
          continue;
        }

        drawEmber(ctx, e, frame);
      }

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.x += p.vx + Math.sin(frame * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.y += p.vy + Math.cos(frame * p.swayFreq * 0.8 + p.swayPhase) * 0.08;
        p.rot += p.vRot;

        if (p.x < -36 || p.x > width + 36 || p.y > height + 30) {
          petals[i] = createPetal(width, height, false, i);
          continue;
        }

        drawPetal(ctx, p, frame);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, emberCount, petalCount]);

  if (!active) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
