import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';

interface SacredEmbersCanvasProps {
  active: boolean;
  emberCount?: number;
  petalCount?: number;
  className?: string;
}

interface EmberSpec {
  id: number;
  left: string;
  bottom: string;
  size: number;
  dx: string;
  rise: string;
  dur: string;
  delay: string;
}

interface PetalSpec {
  id: number;
  top: string;
  width: number;
  height: number;
  dur: string;
  delay: string;
  isMarigold: boolean;
  leftToRight: boolean;
}

const EMBER_SPECS: readonly EmberSpec[] = [
  { id: 1, left: '48%', bottom: '17%', size: 5, dx: '12px', rise: '-52dvh', dur: '4.6s', delay: '-0.8s' },
  { id: 2, left: '52%', bottom: '16%', size: 4, dx: '-14px', rise: '-48dvh', dur: '5.1s', delay: '-2.2s' },
  { id: 3, left: '45%', bottom: '18%', size: 3.5, dx: '16px', rise: '-56dvh', dur: '4.9s', delay: '-3.4s' },
  { id: 4, left: '55%', bottom: '17%', size: 4.5, dx: '-10px', rise: '-44dvh', dur: '4.2s', delay: '-1.5s' },
  { id: 5, left: '50%', bottom: '15%', size: 5, dx: '8px', rise: '-58dvh', dur: '5.5s', delay: '-4.1s' },
  { id: 6, left: '43%', bottom: '19%', size: 3.5, dx: '-16px', rise: '-46dvh', dur: '4.8s', delay: '-2.7s' },
  { id: 7, left: '57%', bottom: '18%', size: 4, dx: '14px', rise: '-50dvh', dur: '5.3s', delay: '-0.3s' },
  { id: 8, left: '49%', bottom: '16%', size: 3, dx: '-12px', rise: '-54dvh', dur: '4.5s', delay: '-3.9s' },
  { id: 9, left: '46%', bottom: '17%', size: 4.5, dx: '10px', rise: '-49dvh', dur: '5.0s', delay: '-1.1s' },
  { id: 10, left: '54%', bottom: '16%', size: 3.5, dx: '-15px', rise: '-55dvh', dur: '5.4s', delay: '-2.9s' },
  { id: 11, left: '42%', bottom: '18%', size: 4, dx: '18px', rise: '-45dvh', dur: '4.7s', delay: '-4.4s' },
  { id: 12, left: '58%', bottom: '17%', size: 3.5, dx: '-11px', rise: '-51dvh', dur: '4.4s', delay: '-1.9s' },
  { id: 13, left: '51%', bottom: '19%', size: 5, dx: '13px', rise: '-57dvh', dur: '5.6s', delay: '-3.1s' },
  { id: 14, left: '44%', bottom: '16%', size: 3, dx: '-9px', rise: '-47dvh', dur: '4.3s', delay: '-0.5s' },
  { id: 15, left: '56%', bottom: '18%', size: 4, dx: '15px', rise: '-53dvh', dur: '5.2s', delay: '-3.7s' },
  { id: 16, left: '47%', bottom: '15%', size: 3.5, dx: '-13px', rise: '-49dvh', dur: '4.8s', delay: '-2.4s' },
  { id: 17, left: '53%', bottom: '17%', size: 4, dx: '11px', rise: '-54dvh', dur: '5.0s', delay: '-1.6s' },
];

const PETAL_SPECS: readonly PetalSpec[] = [
  { id: 1, top: '11%', width: 11, height: 7, dur: '12.5s', delay: '-2.0s', isMarigold: false, leftToRight: true },
  { id: 2, top: '21%', width: 10, height: 6.5, dur: '14s', delay: '-6.5s', isMarigold: true, leftToRight: false },
  { id: 3, top: '31%', width: 9.5, height: 6, dur: '13.2s', delay: '-9.4s', isMarigold: false, leftToRight: true },
  { id: 4, top: '16%', width: 10.5, height: 6.5, dur: '15s', delay: '-4.2s', isMarigold: true, leftToRight: false },
  { id: 5, top: '27%', width: 9, height: 6, dur: '11.8s', delay: '-8.1s', isMarigold: false, leftToRight: true },
];

export function SacredEmbersCanvas({
  active,
  emberCount = 16,
  petalCount = 5,
  className = 'pointer-events-none absolute inset-0 z-10 h-full w-full overflow-hidden',
}: SacredEmbersCanvasProps) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!active) return null;

  const visibleEmberCount = isMobile
    ? Math.min(emberCount, 8)
    : Math.min(emberCount, EMBER_SPECS.length);
  const visiblePetalCount = isMobile
    ? Math.min(petalCount, 3)
    : Math.min(petalCount, PETAL_SPECS.length);

  return (
    <div aria-hidden="true" className={`${className} overflow-hidden`}>
      {EMBER_SPECS.slice(0, visibleEmberCount).map((e) => (
        <span
          key={`ember-${e.id}`}
          className="hero-ember-dot"
          style={
            {
              left: e.left,
              bottom: e.bottom,
              width: `${e.size}px`,
              height: `${e.size}px`,
              '--ember-dx': e.dx,
              '--ember-rise': e.rise,
              '--ember-dur': e.dur,
              '--ember-delay': e.delay,
            } as CSSProperties
          }
        />
      ))}

      {PETAL_SPECS.slice(0, visiblePetalCount).map((p) => (
        <span
          key={`petal-${p.id}`}
          className={`hero-petal-el ${
            p.isMarigold ? 'hero-petal-marigold' : 'hero-petal-rose'
          } ${
            p.leftToRight ? 'animate-hero-petal-lr' : 'animate-hero-petal-rl'
          }`}
          style={
            {
              top: p.top,
              left: 0,
              width: `${p.width}px`,
              height: `${p.height}px`,
              '--petal-dur': p.dur,
              '--petal-delay': p.delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
