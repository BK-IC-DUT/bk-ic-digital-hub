// Editorial Section Heading — Bright Sky-White Innovation Hub Typography (Large & Readable)
import React from 'react';
import { vn } from '../../utils/vietnameseTypography';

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
  const defaultMaxWidth = isCenter ? 'max-w-3xl' : 'max-w-3xl';

  return (
    <div
      className={`space-y-3.5 ${isCenter ? 'text-center mx-auto' : ''} ${hasCustomMaxWidth ? '' : defaultMaxWidth} ${className}`}
    >
      {eyebrow && (
        <div
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-sm font-semibold uppercase tracking-[0.12em] ${
            dark
              ? 'bg-white/15 text-[#E0F2FE] border border-white/20'
              : 'bg-[#E0F2FE]/80 text-[#075985] border border-[#BAE6FD]'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${dark ? 'bg-[#38BDF8]' : 'bg-[#0284C7]'}`} />
          <span>{eyebrow}</span>
        </div>
      )}

      <h2
        className={`font-black tracking-[-0.025em] leading-[1.14] text-balance ${
          titleClassName || 'text-3xl sm:text-4xl lg:text-[44px]'
        } ${dark ? 'text-white' : 'text-[#0F172A]'}`}
      >
        {typeof title === 'string' ? vn(title) : title}
      </h2>

      {subtitle && (
        <p
          className={`text-base sm:text-lg leading-relaxed font-normal text-pretty max-w-2xl ${
            isCenter ? 'mx-auto' : ''
          } ${dark ? 'text-sky-100' : 'text-[#334155]'}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
