// BK-IC Public Layout with Navbar, Footer, Tech Grid Background & Page Transitions
import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { TechGridParticles } from '../effects/TechGridParticles';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';
import { AntigravityParticleField } from '../effects/AntigravityParticleField';
import { CustomCursor } from '../effects/CustomCursor';
import { PageTransition } from '../effects/PageTransition';

export const PublicLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-white relative overflow-x-clip text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985]">
      {/* Custom Interactive Cursor (Desktop Public Pages Only) */}
      <CustomCursor />

      {/* Global Fixed Interactive Antigravity Particle Layer (Visible everywhere as you scroll) */}
      <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden select-none">
        <AntigravityParticleField />
        <TechGridParticles density="subtle" showGrid={true} showParticles={false} className="fixed inset-0 opacity-40" />
        <GlowingLightTrails variant="ambient-trails" opacity={0.12} className="fixed inset-0" />
      </div>

      {/* Primary Navigation Bar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex flex-col">
        <PageTransition />
      </main>

      {/* Minimalist Light Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};
