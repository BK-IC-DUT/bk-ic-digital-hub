// BK-IC Digital Hub — Official BK-IC Club Logo Interactive Custom Cursor
// Desktop fine-pointer only; zero React re-renders on mousemove (GPU translate3d + rAF inertia)
import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, select, summary, [data-cursor="pointer"], .cursor-pointer, .cursor-zoom-in';
const TEXT_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

export const CustomCursor: React.FC = () => {
  const logoRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    document.documentElement.classList.add('bkic-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let haloX = -100;
    let haloY = -100;
    let visible = false;
    let isPressed = false;
    let hoverTarget: Element | null = null;
    let hoverDirty = false;
    let isHovering = false;
    let isTextInput = false;
    let logoScale = 1;
    let appliedState = '';
    let rafId = 0;

    // Writes styles only when the cursor mode actually changes (not on every mouse move)
    const applyVisualState = () => {
      const logo = logoRef.current;
      const halo = haloRef.current;
      if (!logo || !halo) return;

      const state = !visible || isTextInput ? 'hidden' : isPressed ? 'pressed' : isHovering ? 'hover' : 'idle';
      if (state === appliedState) return;
      appliedState = state;

      if (state === 'hidden') {
        logo.style.opacity = '0';
        halo.style.opacity = '0';
        return;
      }

      logo.style.opacity = '1';
      halo.style.opacity = '1';

      if (state === 'pressed') {
        logoScale = 0.85;
        halo.style.width = '36px';
        halo.style.height = '36px';
        halo.style.borderColor = '#0284C7';
        halo.style.backgroundColor = 'rgba(2, 132, 199, 0.18)';
      } else if (state === 'hover') {
        logoScale = 1.22;
        halo.style.width = '54px';
        halo.style.height = '54px';
        halo.style.borderColor = '#0284C7';
        halo.style.backgroundColor = 'rgba(56, 189, 248, 0.16)';
      } else {
        logoScale = 1;
        halo.style.width = '42px';
        halo.style.height = '42px';
        halo.style.borderColor = 'rgba(2, 132, 199, 0.45)';
        halo.style.backgroundColor = 'rgba(56, 189, 248, 0.08)';
      }
    };

    // One frame per mouse movement; the loop stops by itself once the halo has caught up,
    // so an idle cursor costs nothing.
    const frame = () => {
      rafId = 0;

      if (hoverDirty) {
        hoverDirty = false;
        isTextInput = Boolean(hoverTarget?.closest(TEXT_INPUT_SELECTOR));
        isHovering = !isTextInput && Boolean(hoverTarget?.closest(INTERACTIVE_SELECTOR));
      }
      applyVisualState();

      haloX += (mouseX - haloX) * 0.18;
      haloY += (mouseY - haloY) * 0.18;

      if (logoRef.current) {
        logoRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${logoScale})`;
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloX}px, ${haloY}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(mouseX - haloX) > 0.1 || Math.abs(mouseY - haloY) > 0.1) {
        schedule();
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(frame);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        haloX = mouseX;
        haloY = mouseY;
        visible = true;
      }

      hoverTarget = e.target as Element | null;
      hoverDirty = true;
      schedule();
    };

    const handleMouseDown = () => {
      isPressed = true;
      schedule();
    };

    const handleMouseUp = () => {
      isPressed = false;
      schedule();
    };

    const handleMouseLeave = () => {
      visible = false;
      schedule();
    };

    const handleMouseEnter = () => {
      visible = true;
      schedule();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      document.documentElement.classList.remove('bkic-custom-cursor');
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Trailing Sky-Blue Halo Ring */}
      <div
        ref={haloRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          width: '42px',
          height: '42px',
          borderColor: 'rgba(2, 132, 199, 0.45)',
          backgroundColor: 'rgba(56, 189, 248, 0.08)'
        }}
        className="fixed top-0 left-0 z-[99998] pointer-events-none rounded-full border-[1.5px] transition-[width,height,background-color,border-color,opacity] duration-200 ease-out will-change-transform hidden lg:block"
      />

      {/* Official BK-IC Club Logo Cursor Emblem */}
      <div
        ref={logoRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 z-[99999] pointer-events-none h-8 w-8 rounded-full bg-white p-0.5 border border-[#0284C7]/70 shadow-[0_4px_14px_rgba(2,132,199,0.32)] transition-opacity duration-150 will-change-transform hidden lg:flex items-center justify-center overflow-hidden"
      >
        <img
          src="/images/bkic/bkic_logo.jpg"
          alt=""
          className="h-full w-full object-contain rounded-full select-none"
          draggable={false}
        />
      </div>
    </>,
    document.body
  );
};
