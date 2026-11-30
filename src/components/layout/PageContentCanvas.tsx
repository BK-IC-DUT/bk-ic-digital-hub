// BK-IC Digital Hub — Reusable Institutional Page Content Canvas
// Provides the signature pure white continuous canvas with subtle tech grid & ambient trails
import React from 'react';
import { TechGridParticles } from '../effects/TechGridParticles';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';

export interface PageContentCanvasProps {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
}

export const PageContentCanvas: React.FC<PageContentCanvasProps> = ({
  children,
  className = '',
  fullWidth = false
}) => {
  return (
    <div className="relative bg-white/30 -mt-1 text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985]">
      {/* Subtle Architectural Grid & Restrained Trails */}
      <TechGridParticles density="subtle" showGrid={true} showParticles={false} />
      <GlowingLightTrails variant="ambient-trails" opacity={0.18} />

      {/* Main Content Area */}
      <div className={`relative z-10 ${fullWidth ? 'w-full' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'} py-10 sm:py-14 space-y-12 ${className}`}>
        {children}
      </div>
    </div>
  );
};

