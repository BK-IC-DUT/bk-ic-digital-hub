// BK-IC Digital Hub — Reusable Institutional Page Content Canvas
// Translucent white canvas; the tech grid & ambient trails behind it are mounted once in PublicLayout
import React from 'react';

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

      {/* Main Content Area */}
      <div className={`relative z-10 ${fullWidth ? 'w-full' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'} py-7 sm:py-14 space-y-9 sm:space-y-12 ${className}`}>
        {children}
      </div>
    </div>
  );
};

