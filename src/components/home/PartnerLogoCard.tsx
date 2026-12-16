// BK-IC Digital Hub — Partner Logo Card Component (1Hub-Inspired Clean Logo Tile)
import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { PartnerItem } from '../../data/homeData';

interface PartnerLogoCardProps {
  partner: PartnerItem;
}

export const PartnerLogoCard: React.FC<PartnerLogoCardProps> = ({ partner }) => {
  const [imageError, setImageError] = useState(false);

  const CardContent = (
    <div className="h-full w-full rounded-2xl border border-slate-200/90 bg-white p-5 flex flex-col items-center justify-center text-center hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 group relative">
      {partner.websiteUrl && (
        <span
          className="absolute top-3 right-3 text-slate-300 group-hover:text-[#0284C7] transition-colors"
          aria-hidden="true"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </span>
      )}

      <div className="h-14 w-full flex items-center justify-center overflow-hidden">
        {!imageError ? (
          <img
            src={partner.logo}
            alt={`Logo ${partner.name}`}
            loading="lazy"
            onError={() => setImageError(true)}
            className="max-h-12 max-w-[160px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD] text-[#075985] flex items-center justify-center font-mono font-bold text-sm">
            {partner.initials || partner.name.slice(0, 3).toUpperCase()}
          </div>
        )}
      </div>

      <div className="mt-3 w-full">
        <p className="text-sm sm:text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors line-clamp-2 leading-snug">
          {partner.name}
        </p>
      </div>
    </div>
  );

  if (partner.websiteUrl) {
    return (
      <a
        href={partner.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#0284C7] rounded-2xl"
        title={`${partner.name} (mở liên kết)`}
      >
        {CardContent}
      </a>
    );
  }

  return <div>{CardContent}</div>;
};
