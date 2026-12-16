// BK-IC Digital Hub — Global Interactive Antigravity Particle Field Canvas
// Full-viewport fixed canvas: evenly distributed sky-blue particles with cursor orbital physics & gentle scroll inertia
import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  vx: number;
  vy: number;
  size: number;
  halfLength: number;
  angle: number;
  spin: number;
  driftPhase: number;
  driftSpeed: number;
  depth: number;
  color: string;
  alpha: number;
}

const PALETTE = ['#38BDF8', '#0284C7', '#0EA5E9', '#7DD3FC', '#075985'];

export const AntigravityParticleField: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    // Phones and weak laptops: render at 1x, 30fps, with fewer particles so scrolling stays smooth
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowPower =
      !hasFinePointer || (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 4;

    let animationFrameId = 0;
    let resizeTimer = 0;
    let width = 0;
    let height = 0;
    let lastScrollY = window.scrollY;
    let pendingScrollDelta = 0;
    let skipFrame = false;
    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];

    const sizeCanvas = () => {
      const dpr = lowPower ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
    };

    const initParticles = () => {
      sizeCanvas();

      // Moderate, balanced particle density evenly distributed via jittered grid
      const cols = width < 640 ? 7 : width < 1024 ? 11 : lowPower ? 13 : 16;
      const rows = width < 640 ? 8 : width < 1024 ? 10 : lowPower ? 10 : 12;
      const cellW = width / cols;
      const cellH = height / rows;

      particles = [];
      let index = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = (c + 0.15 + Math.random() * 0.7) * cellW;
          const oy = (r + 0.15 + Math.random() * 0.7) * cellH;
          const size = 1.7 + Math.random() * 2.1;
          const length = 4 + Math.random() * 7.5;
          particles.push({
            x: ox,
            y: oy,
            originX: ox,
            originY: oy,
            vx: 0,
            vy: 0,
            size,
            // Round line caps add size/2 at each end, so the visible capsule is `length` long
            halfLength: Math.max(0.01, (length - size) / 2),
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.011,
            driftPhase: Math.random() * Math.PI * 2,
            driftSpeed: 0.005 + Math.random() * 0.009,
            depth: 0.4 + Math.random() * 0.8,
            color: PALETTE[index % PALETTE.length],
            alpha: 0.28 + Math.random() * 0.34
          });
          index++;
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const hx = Math.cos(p.angle) * p.halfLength;
        const hy = Math.sin(p.angle) * p.halfLength;
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x - hx, p.y - hy);
        ctx.lineTo(p.x + hx, p.y + hy);
        ctx.stroke();
      }
    };

    let tick = 0;
    const animate = () => {
      animationFrameId = window.requestAnimationFrame(animate);

      if (lowPower) {
        skipFrame = !skipFrame;
        if (skipFrame) return;
      }

      tick += 1;
      const scrollImpulse = pendingScrollDelta * 0.045;
      pendingScrollDelta = 0;

      for (const p of particles) {
        const targetX = p.originX + Math.cos(tick * p.driftSpeed + p.driftPhase) * 18;
        const targetY = p.originY + Math.sin(tick * p.driftSpeed * 0.85 + p.driftPhase) * 15;

        // Smooth spring toward weightless orbit
        p.vx += (targetX - p.x) * 0.016;
        p.vy += (targetY - p.y) * 0.016 - scrollImpulse * p.depth;

        // Interactive cursor wave & orbital swirl
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 185;
          if (dist > 1 && dist < radius) {
            const force = ((radius - dist) / radius) * 2.5;
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx += nx * force - ny * force * 0.35;
            p.vy += ny * force + nx * force * 0.35;
            p.angle = Math.atan2(dy, dx);
          }
        }

        p.vx *= 0.88;
        p.vy *= 0.88;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
      }

      draw();
    };

    const start = () => {
      if (prefersReducedMotion || animationFrameId) return;
      animationFrameId = window.requestAnimationFrame(animate);
    };

    const stop = () => {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
    };

    const handlePointerMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    // Weightless scroll inertia: particles subtly drift vertically as you scroll.
    // The handler only records the delta; the impulse is applied once per animation frame.
    const handleScroll = () => {
      const currentY = window.scrollY;
      pendingScrollDelta = Math.max(-40, Math.min(40, pendingScrollDelta + currentY - lastScrollY));
      lastScrollY = currentY;
    };

    // Mobile browsers fire resize continuously while the URL bar slides in/out during scroll.
    // Debounce, and when only the height changed keep the existing particles instead of rebuilding.
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth === width && window.innerHeight === height) return;
        if (window.innerWidth !== width) {
          initParticles();
        } else {
          const ratio = window.innerHeight / height;
          sizeCanvas();
          for (const p of particles) {
            p.originY *= ratio;
            p.y *= ratio;
          }
        }
        if (prefersReducedMotion) draw();
      }, 150);
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') stop();
      else start();
    };

    initParticles();

    if (prefersReducedMotion) {
      draw();
    } else {
      start();
      window.addEventListener('scroll', handleScroll, { passive: true });
      document.addEventListener('visibilitychange', handleVisibility);
      if (hasFinePointer) {
        window.addEventListener('mousemove', handlePointerMove, { passive: true });
        document.addEventListener('mouseleave', handlePointerLeave);
      }
    }
    window.addEventListener('resize', handleResize);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none w-full h-full ${className}`}
    />
  );
};
