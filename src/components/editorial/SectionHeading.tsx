// Editorial Section Heading — 1Hub-Inspired Architectural Typography
import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
  titleClassName?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  dark = false,
  className = '',
  titleClassName = ''
}) => {
  const isCenter = align === 'center';
  const hasCustomMaxWidth = className.includes('max-w-');
  const defaultMaxWidth = isCenter ? 'max-w-3xl' : 'max-w-2xl';

  return (
    <div
      className={`space-y-3 ${isCenter ? 'text-center mx-auto' : ''} ${hasCustomMaxWidth ? '' : defaultMaxWidth} ${className}`}
    >
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] ${
            dark
              ? 'bg-white/10 text-[#38BDF8] border border-white/15'
              : 'bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD]/80'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7]"></span>
          <span>{eyebrow}</span>
        </div>
      )}

      <h2
        className={`font-black tracking-[-0.025em] leading-[1.12] ${
          titleClassName || 'text-2xl sm:text-4xl lg:text-[42px]'
        } ${dark ? 'text-white' : 'text-[#0F172A]'}`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`text-sm sm:text-base leading-relaxed font-normal ${
            dark ? 'text-slate-300' : 'text-[#334155]/85'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};

