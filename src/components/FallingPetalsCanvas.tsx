import { useEffect, useRef } from 'react';

interface FallingPetalsCanvasProps {
  active: boolean;
  petalCount?: number;
  sparkleCount?: number;
  className?: string;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  flipPhase: number;
  flipSpeed: number;
  opacity: number;
  innerColor: string;
  outerColor: string;
}

interface Firefly {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  pulseSpeed: number;
  maxAlpha: number;
}

const PETAL_PALETTES = [
  { inner: 'rgba(248, 206, 218, 0.78)', outer: 'rgba(226, 142, 168, 0.56)' },
  { inner: 'rgba(252, 222, 230, 0.74)', outer: 'rgba(236, 162, 184, 0.52)' },
  { inner: 'rgba(244, 184, 204, 0.72)', outer: 'rgba(212, 118, 150, 0.50)' },
];

function createPetal(width: number, height: number, spawnAbove: boolean): Petal {
  const palette = PETAL_PALETTES[Math.floor(Math.random() * PETAL_PALETTES.length)];
  return {
    x: Math.random() * (width + 120) - 60,
    y: spawnAbove ? -20 - Math.random() * height * 0.7 : Math.random() * height,
    size: 3.2 + Math.random() * 2.6,
    vx: 0.18 + Math.random() * 0.34,
    vy: 0.4 + Math.random() * 0.48,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.018,
    swayAmp: 0.24 + Math.random() * 0.42,
    swayFreq: 0.011 + Math.random() * 0.012,
    swayPhase: Math.random() * Math.PI * 2,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.018 + Math.random() * 0.022,
    opacity: 0.42 + Math.random() * 0.28,
    innerColor: palette.inner,
    outerColor: palette.outer,
  };
}

function createFirefly(width: number, height: number): Firefly {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    // Crisp 2px-4px total diameter glints (radius 1.0px - 2.0px)
    radius: 0.95 + Math.random() * 0.95,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.14 - Math.random() * 0.26,
    phase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.032 + Math.random() * 0.035,
    maxAlpha: 0.55 + Math.random() * 0.38,
  };
}

function drawWatercolorPetal(ctx: CanvasRenderingContext2D, p: Petal) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  const tilt = 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase));
  ctx.scale(1, tilt);
  ctx.globalAlpha = p.opacity;

  const s = p.size;
  const grad = ctx.createRadialGradient(-s * 0.2, -s * 0.15, s * 0.1, 0, 0, s * 1.1);
  grad.addColorStop(0, p.innerColor);
  grad.addColorStop(1, p.outerColor);

  ctx.beginPath();
  ctx.moveTo(0, -s * 0.88);
  ctx.bezierCurveTo(s * 0.92, -s * 0.82, s * 1.05, s * 0.32, 0, s * 0.92);
  ctx.bezierCurveTo(-s * 1.02, s * 0.42, -s * 0.82, -s * 0.76, 0, -s * 0.88);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.restore();
}

function drawGoldenFirefly(ctx: CanvasRenderingContext2D, f: Firefly, frame: number) {
  const pulse = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(frame * f.pulseSpeed + f.phase));
  const alpha = f.maxAlpha * pulse;
  // Tight crisp 2px-4px diameter glint (no huge blurry yellow halo)
  const glintR = f.radius * 1.35;

  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, glintR);
  grad.addColorStop(0, 'rgba(255, 250, 224, 1)');
  grad.addColorStop(0.55, 'rgba(222, 182, 82, 0.72)');
  grad.addColorStop(1, 'rgba(200, 162, 74, 0)');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(f.x, f.y, glintR, 0, Math.PI * 2);
  ctx.fill();

  // Tiny crisp specular pinpoint core (1px - 2px diameter)
  ctx.fillStyle = 'rgba(255, 253, 240, 0.98)';
  ctx.beginPath();
  ctx.arc(f.x, f.y, Math.max(0.55, f.radius * 0.48), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function FallingPetalsCanvas({
  active,
  petalCount = 20,
  sparkleCount = 22,
  className = 'pointer-events-none fixed inset-0 z-30 h-full w-full',
}: FallingPetalsCanvasProps) {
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

    const isMobileViewport = window.innerWidth < 768;
    const effectivePetalCount = isMobileViewport
      ? Math.min(petalCount, 5)
      : petalCount;
    const effectiveSparkleCount = isMobileViewport
      ? Math.min(sparkleCount, 10)
      : sparkleCount;

    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(
        window.devicePixelRatio || 1,
        window.innerWidth < 768 ? 1.5 : 2
      );
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const petals: Petal[] = Array.from({ length: effectivePetalCount }, () =>
      createPetal(width, height, false)
    );
    const fireflies: Firefly[] = Array.from(
      { length: effectiveSparkleCount },
      () => createFirefly(width, height)
    );

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      petals.slice(0, 8).forEach((p) => drawWatercolorPetal(ctx, p));
      fireflies.slice(0, 10).forEach((f) => drawGoldenFirefly(ctx, f, 1));
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.x += p.vx + Math.sin(frame * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.flipPhase += p.flipSpeed;

        if (p.y > height + 24 || p.x > width + 40) {
          p.x = Math.random() * (width + 80) - 90;
          p.y = -18 - Math.random() * 40;
          p.rotation = Math.random() * Math.PI * 2;
        }

        drawWatercolorPetal(ctx, p);
      }

      for (let i = 0; i < fireflies.length; i += 1) {
        const f = fireflies[i];
        f.x += f.vx + Math.sin(frame * 0.015 + f.phase) * 0.25;
        f.y += f.vy;

        if (f.y < -16) {
          f.y = height + 16;
          f.x = Math.random() * width;
        }
        if (f.x < -16) f.x = width + 16;
        if (f.x > width + 16) f.x = -16;

        drawGoldenFirefly(ctx, f, frame);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, petalCount, sparkleCount]);

  if (!active) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
