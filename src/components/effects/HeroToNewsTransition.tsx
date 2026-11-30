// BK-IC Digital Hub — Hero to Content Section Gradient Transition Component
// Luminous light Sky-Ice-to-White progression (default) + dark fallback support
import React from 'react';

interface HeroToNewsTransitionProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export const HeroToNewsTransition: React.FC<HeroToNewsTransitionProps> = React.memo(({
  className = '',
  variant = 'light'
}) => {
  const background =
    variant === 'dark'
      ? 'linear-gradient(180deg, #070D22 0%, #38BDF8 50%, #FFFFFF 100%)'
      : 'linear-gradient(180deg, #E0F2FE 0%, #F0F8FF 48%, #FFFFFF 100%)';

  return (
    <div
      aria-hidden="true"
      className={`relative w-full pointer-events-none select-none -mt-1 -mb-1 z-10 ${
        variant === 'dark' ? 'h-32 sm:h-40' : 'h-12 sm:h-16 opacity-35'
      } ${className}`}
      style={{ background }}
    />
  );
});
