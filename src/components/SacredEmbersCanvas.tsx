import { useEffect, useRef } from 'react';

interface SacredEmbersCanvasProps {
  active: boolean;
  emberCount?: number;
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

function createEmber(width: number, height: number, prewarm: boolean): Ember {
  // Spawn right around the sacred Agni fire in the lower center of the courtyard
  const spreadX = Math.min(width * 0.16, 86);
  const startY = height * (0.76 + Math.random() * 0.08);
  const endY = height * (0.20 + Math.random() * 0.22);
  const progress = prewarm ? Math.random() : 0;

  return {
    x: width * 0.5 + (Math.random() - 0.5) * spreadX * (1 + progress * 1.1),
    y: startY - progress * (startY - endY),
    startY,
    endY,
    // Crisp 1.5px–3px diameter embers (radius 0.75px–1.5px)
    radius: 0.75 + Math.random() * 0.75,
    vx: (Math.random() - 0.5) * 0.16,
    vy: -0.24 - Math.random() * 0.34,
    swayAmp: 0.16 + Math.random() * 0.26,
    swayFreq: 0.014 + Math.random() * 0.016,
    phase: Math.random() * Math.PI * 2,
    flickerSpeed: 0.045 + Math.random() * 0.045,
    maxAlpha: 0.62 + Math.random() * 0.34,
    warmTint: Math.random(),
  };
}

function drawEmber(ctx: CanvasRenderingContext2D, e: Ember, frame: number) {
  const travel = Math.max(1, e.startY - e.endY);
  const progress = Math.min(1, Math.max(0, (e.startY - e.y) / travel));

  // Smooth fade-in as ember rises from flame, graceful dissolve into the sunset sky
  const fadeIn = Math.min(1, progress / 0.14);
  const fadeOut = progress > 0.52 ? Math.max(0, 1 - (progress - 0.52) / 0.48) : 1;
  const flicker = 0.58 + 0.42 * (0.5 + 0.5 * Math.sin(frame * e.flickerSpeed + e.phase));
  const alpha = e.maxAlpha * fadeIn * fadeOut * flicker;

  if (alpha <= 0.01) return;

  const haloR = e.radius * 2.4;
  const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, haloR);

  if (e.warmTint > 0.45) {
    // Bright golden-amber spark
    grad.addColorStop(0, 'rgba(255, 246, 206, 1)');
    grad.addColorStop(0.42, 'rgba(248, 184, 68, 0.78)');
    grad.addColorStop(1, 'rgba(224, 118, 28, 0)');
  } else {
    // Deep warm ember orange-gold
    grad.addColorStop(0, 'rgba(255, 232, 174, 1)');
    grad.addColorStop(0.45, 'rgba(242, 146, 46, 0.76)');
    grad.addColorStop(1, 'rgba(196, 82, 20, 0)');
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(e.x, e.y, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing ember core (1.5px–3px visual speck)
  ctx.fillStyle = 'rgba(255, 250, 228, 0.96)';
  ctx.beginPath();
  ctx.arc(e.x, e.y, Math.max(0.55, e.radius * 0.62), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function SacredEmbersCanvas({
  active,
  emberCount = 18,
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

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      embers.forEach((e) => drawEmber(ctx, e, 12));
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

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, emberCount]);

  if (!active) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
