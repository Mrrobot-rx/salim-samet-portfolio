/**
 * WorldBackground — single persistent animated canvas behind the whole site.
 *
 * One managed canvas replaces the hero-local particle system so motion
 * continues across every destination without competing animation loops.
 * Performance rules (Galaxy A24 / mid-range Android first):
 * - DPR clamped to 1.5, particle count scaled by viewport area
 * - links resolved through a spatial grid instead of O(n²) pair checks
 * - animation pauses while the tab is hidden
 * - prefers-reduced-motion and Data Saver get one static frame, no loop
 */
import { useEffect, useRef } from 'react';
import './WorldBackground.css';

interface Particle {
  idx: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rgb: string;
  depth: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  tw: number;
}

const CELL = 120;
const LINK_DIST = 130;

function pickRgb(): string {
  const r = Math.random();
  if (r < 0.55) return '0,217,197';
  if (r < 0.9) return '199,255,74';
  return '255,113,63';
}

export function WorldBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

    let raf = 0;
    let destroyed = false;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let stars: Star[] = [];
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let resizeTimer = 0;

    function targetCount(w: number, h: number): number {
      return Math.max(24, Math.min(72, Math.floor((w * h) / 22000)));
    }

    function build() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = Array.from({ length: targetCount(width, height) }, (_, i) => ({
        idx: i,
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.5 + 0.25,
        phase: Math.random() * Math.PI * 2,
        rgb: pickRgb(),
        depth: Math.random() * 0.6 + 0.4,
      }));

      stars = Array.from(
        { length: Math.min(90, Math.floor((width * height) / 16000)) },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.1 + 0.3,
          alpha: Math.random() * 0.5 + 0.15,
          tw: Math.random() * Math.PI * 2,
        }),
      );
    }

    function drawStars(now: number) {
      for (const s of stars) {
        const tw = 0.7 + 0.3 * Math.sin(now / 900 + s.tw);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(234,244,242,${(s.alpha * tw).toFixed(3)})`;
        ctx.fill();
      }
    }

    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      drawStars(0);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb},${p.alpha})`;
        ctx.fill();
      }
    }

    function frame(now: number) {
      if (destroyed) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) return;

      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      ctx.clearRect(0, 0, width, height);
      drawStars(now);

      // Move particles and bucket them into a spatial grid.
      const grid = new Map<string, Particle[]>();
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.01;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        const key = `${Math.floor(p.x / CELL)}:${Math.floor(p.y / CELL)}`;
        const bucket = grid.get(key);
        if (bucket) bucket.push(p);
        else grid.set(key, [p]);
      }

      // Links: only pairs within neighbouring cells, each drawn once.
      ctx.lineWidth = 0.5;
      for (const p of particles) {
        const cx = Math.floor(p.x / CELL);
        const cy = Math.floor(p.y / CELL);
        for (let gx = cx - 1; gx <= cx + 1; gx++) {
          for (let gy = cy - 1; gy <= cy + 1; gy++) {
            const bucket = grid.get(`${gx}:${gy}`);
            if (!bucket) continue;
            for (const q of bucket) {
              if (q.idx <= p.idx) continue;
              const dx = p.x - q.x;
              const dy = p.y - q.y;
              const dist2 = dx * dx + dy * dy;
              if (dist2 < LINK_DIST * LINK_DIST) {
                const opacity = (1 - Math.sqrt(dist2) / LINK_DIST) * 0.14;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
                ctx.strokeStyle = `rgba(72, 224, 201,${opacity.toFixed(3)})`;
                ctx.stroke();
              }
            }
          }
        }
      }

      for (const p of particles) {
        const pulse = p.alpha * (0.7 + 0.3 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x + pointerX * p.depth, p.y + pointerY * p.depth, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb},${pulse.toFixed(3)})`;
        ctx.fill();
      }
    }

    function start() {
      cancelAnimationFrame(raf);
      if (reducedMq.matches || saveData) {
        drawStatic();
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        start();
      }, 180);
    }

    function onPointerMove(e: PointerEvent) {
      if (width === 0 || height === 0) return;
      targetX = ((e.clientX / width) - 0.5) * 14;
      targetY = ((e.clientY / height) - 0.5) * 10;
    }

    build();
    start();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    reducedMq.addEventListener('change', start);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      reducedMq.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={canvasRef} className="world-background" aria-hidden="true" />;
}

export default WorldBackground;
