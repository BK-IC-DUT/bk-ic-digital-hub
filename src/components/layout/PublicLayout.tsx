// BK-IC Public Layout with Navbar, Footer, Tech Grid Background & Page Transitions
import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { TechGridParticles } from '../effects/TechGridParticles';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';
import { PageTransition } from '../effects/PageTransition';

export const PublicLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white relative overflow-x-clip text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985]">
      {/* Subtle Architectural Grid & Ambient Trails (Restrained for Clean Hub Readability) */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none opacity-60">
        <TechGridParticles density="subtle" showGrid={true} showParticles={false} className="fixed inset-0" />
        <GlowingLightTrails variant="ambient-trails" opacity={0.18} className="fixed inset-0" />
      </div>

      {/* Primary Navigation Bar */}
      <Navbar />

      {/* Main Content Area with Smooth Page Transition Cross-Fade & Lift */}
      <main className="flex-1 relative z-10 flex flex-col">
        <PageTransition />
      </main>

      {/* Institutional Hub Footer */}
      <Footer />
    </div>
  );
};
