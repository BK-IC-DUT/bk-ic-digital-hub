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
  length: number;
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
    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let lastScrollY = window.scrollY;
    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];

    const initParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Moderate, balanced particle density evenly distributed via jittered grid
      const cols = width < 640 ? 9 : width < 1024 ? 13 : 16;
      const rows = width < 640 ? 10 : width < 1024 ? 11 : 12;
      const cellW = width / cols;
      const cellH = height / rows;

      particles = [];
      let index = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = (c + 0.15 + Math.random() * 0.7) * cellW;
          const oy = (r + 0.15 + Math.random() * 0.7) * cellH;
          const depth = 0.4 + Math.random() * 0.8;
          particles.push({
            x: ox,
            y: oy,
            originX: ox,
            originY: oy,
            vx: 0,
            vy: 0,
            size: 1.7 + Math.random() * 2.1,
            length: 4 + Math.random() * 7.5,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.011,
            driftPhase: Math.random() * Math.PI * 2,
            driftSpeed: 0.005 + Math.random() * 0.009,
            depth,
            color: PALETTE[index % PALETTE.length],
            alpha: 0.28 + Math.random() * 0.34
          });
          index++;
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(-p.length / 2, -p.size / 2, p.length, p.size, p.size / 2);
        ctx.fill();
        ctx.restore();
      }
    };

    let tick = 0;
    const animate = () => {
      if (document.visibilityState === 'hidden') {
        animationFrameId = window.requestAnimationFrame(animate);
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const targetX = p.originX + Math.cos(tick * p.driftSpeed + p.driftPhase) * 18;
        const targetY = p.originY + Math.sin(tick * p.driftSpeed * 0.85 + p.driftPhase) * 15;

        // Smooth spring toward weightless orbit
        p.vx += (targetX - p.x) * 0.016;
        p.vy += (targetY - p.y) * 0.016;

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

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(-p.length / 2, -p.size / 2, p.length, p.size, p.size / 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = window.requestAnimationFrame(animate);
    };

    const handlePointerMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    // Weightless scroll inertia: particles subtly drift vertically as you scroll
    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.max(-40, Math.min(40, currentY - lastScrollY));
      lastScrollY = currentY;
      if (prefersReducedMotion || delta === 0) return;

      for (const p of particles) {
        p.vy -= delta * 0.045 * p.depth;
      }
    };

    initParticles();

    if (prefersReducedMotion) {
      drawStatic();
    } else {
      animationFrameId = window.requestAnimationFrame(animate);
    }

    window.addEventListener('resize', initParticles);
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', initParticles);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mouseleave', handlePointerLeave);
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
