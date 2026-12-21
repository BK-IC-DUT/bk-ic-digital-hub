// BK-IC Digital Hub — Reusable Bright Sky-White Institutional Page Hero Banner
// Luminous light gradient (#E0F2FE -> #F0F8FF -> #FFFFFF) inspired by PhuocHB × 1Hub
import React from 'react';
import { ScrollReveal } from '../effects/ScrollReveal';
import { Breadcrumbs, type BreadcrumbItem } from '../editorial/Breadcrumbs';
import { vn } from '../../utils/vietnameseTypography';

export interface PageHeroBannerProps {
  eyebrow?: string;
  badge?: React.ReactNode;
  title: string;
  titleHighlight?: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
  /** Larger headline and subtitle (default) */
  large?: boolean;
}

export const PageHeroBanner: React.FC<PageHeroBannerProps> = ({
  eyebrow,
  badge,
  title,
  titleHighlight,
  subtitle,
  breadcrumbs,
  actions,
  children,
  compact = false,
  large = true
}) => {
  return (
    <div className="relative">
      <section
        className={`relative bg-gradient-to-b from-[#E0F2FE]/55 via-[#F0F8FF]/40 to-transparent text-[#0F172A] overflow-hidden border-b border-[#BAE6FD]/60 ${
          compact ? 'pt-9 pb-7 sm:pt-18 sm:pb-12' : 'pt-11 pb-8 sm:pt-24 sm:pb-16'
        }`}
      >
        {/* Soft Luminous Sky Ambient Halos (Global Antigravity Particles Shine Through) */}
        <div className="absolute -top-24 left-1/4 w-[680px] h-[360px] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.20)_0%,rgba(224,242,254,0.12)_50%,transparent_75%)] pointer-events-none" />
        <div className="absolute top-1/3 -right-24 w-[480px] h-[320px] bg-[radial-gradient(circle_at_center,rgba(2,132,199,0.10)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          {/* Light Breadcrumbs */}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <ScrollReveal direction="down" distance={10} duration={0.45}>
              <Breadcrumbs items={breadcrumbs} variant="light" />
            </ScrollReveal>
          )}

          {/* Eyebrow / Badge */}
          {(eyebrow || badge) && (
            <ScrollReveal direction="down" distance={12} duration={0.5}>
              <div className="flex flex-wrap items-center gap-3">
                {eyebrow && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/90 border border-[#BAE6FD] text-xs font-semibold tracking-[0.1em] text-[#075985] uppercase shadow-2xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0284C7]" />
                    <span>{eyebrow}</span>
                  </span>
                )}
                {badge}
              </div>
            </ScrollReveal>
          )}

          {/* Large Confident Display Headline */}
          <div className="space-y-3 sm:space-y-4 max-w-4xl">
            <ScrollReveal direction="up" distance={18} delay={0.06} duration={0.55}>
              <h1 className={`${large ? 'text-[34px] sm:text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl lg:text-5xl'} font-black tracking-[-0.03em] leading-[1.1] text-[#0F172A] text-balance`}>
                {title ? <>{vn(title)} </> : null}
                {titleHighlight && (
                  <span className="bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#38BDF8] bg-clip-text text-transparent block sm:inline">
                    {vn(titleHighlight)}
                  </span>
                )}
              </h1>
            </ScrollReveal>

            {subtitle && (
              <ScrollReveal direction="up" distance={14} delay={0.12} duration={0.55}>
                <p className={`${large ? 'text-base sm:text-lg lg:text-xl' : 'text-base sm:text-lg'} text-[#334155] font-normal leading-relaxed max-w-2xl text-pretty`}>
                  {subtitle}
                </p>
              </ScrollReveal>
            )}
          </div>

          {actions && (
            <ScrollReveal direction="up" distance={12} delay={0.18} duration={0.5}>
              <div className="pt-2">{actions}</div>
            </ScrollReveal>
          )}
          {children}
        </div>
      </section>
    </div>
  );
};
