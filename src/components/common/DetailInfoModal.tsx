// BK-IC Digital Hub — Reusable Clean Detail Info Modal (Portal-mounted to document.body)
// Displays full structured details when a user clicks a minimalist title-only card
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { vn } from '../../utils/vietnameseTypography';

export interface DetailInfoMeta {
  label: string;
  value: string;
}

export interface DetailInfoAction {
  label: string;
  to?: string;
  href?: string;
  onClick?: () => void;
}

export interface DetailInfoData {
  eyebrow?: string;
  badge?: string;
  title: string;
  image?: string;
  description?: string;
  paragraphs?: string[];
  points?: string[];
  highlight?: string;
  meta?: DetailInfoMeta[];
  primaryAction?: DetailInfoAction;
  secondaryAction?: DetailInfoAction;
}

interface DetailInfoModalProps {
  data: DetailInfoData | null;
  onClose: () => void;
}

export const DetailInfoModal: React.FC<DetailInfoModalProps> = ({ data, onClose }) => {
  useEffect(() => {
    if (!data) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [data, onClose]);

  if (!data) return null;

  const renderActionButton = (action: DetailInfoAction, isPrimary: boolean) => {
    const className = isPrimary
      ? 'w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-sm sm:text-base font-bold transition cursor-pointer'
      : 'w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-[#075985] text-sm sm:text-base font-semibold transition cursor-pointer';

    if (action.onClick) {
      return (
        <button
          type="button"
          onClick={() => {
            onClose();
            action.onClick?.();
          }}
          className={className}
        >
          <span>{action.label}</span>
        </button>
      );
    }

    if (action.href) {
      const isExternal = action.href.startsWith('http');
      return (
        <a
          href={action.href}
          target={isExternal ? '_blank' : '_self'}
          rel="noopener noreferrer"
          onClick={onClose}
          className={className}
        >
          <span>{action.label}</span>
        </a>
      );
    }

    if (action.to) {
      return (
        <Link to={action.to} onClick={onClose} className={className}>
          <span>{action.label}</span>
        </Link>
      );
    }

    return null;
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#050C1F]/65 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-info-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-2xl max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white border-t sm:border border-slate-200 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 sm:slide-in-from-bottom-0 duration-200"
      >
        {/* Mobile Bottom-Sheet Drag Indicator */}
        {!data.image && (
          <div aria-hidden="true" className="sm:hidden flex justify-center pt-2.5 pb-0.5">
            <span className="w-10 h-1 rounded-full bg-slate-300" />
          </div>
        )}
        {/* Top Close Bar / Cover Image */}
        {data.image ? (
          <div className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden">
            <img
              src={data.image}
              alt={data.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/70 via-transparent to-[#050C1F]/30 pointer-events-none" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng chi tiết"
              className="absolute top-3.5 right-3.5 h-9 w-9 rounded-xl bg-slate-950/70 hover:bg-slate-950 text-white backdrop-blur-md border border-white/15 flex items-center justify-center transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {(data.eyebrow || data.badge) && (
              <div className="absolute bottom-3.5 left-5 flex flex-wrap items-center gap-2">
                {data.eyebrow && (
                  <span className="px-2.5 py-0.5 rounded-md bg-[#0284C7] text-white text-xs font-mono font-bold uppercase tracking-wider">
                    {data.eyebrow}
                  </span>
                )}
                {data.badge && (
                  <span className="px-2.5 py-0.5 rounded-md bg-white/95 text-[#075985] text-[13px] font-bold">
                    {data.badge}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              {data.eyebrow && (
                <span className="px-2.5 py-0.5 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[#075985] text-xs font-mono font-bold uppercase tracking-wider">
                  {data.eyebrow}
                </span>
              )}
              {data.badge && (
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[13px] font-semibold">
                  {data.badge}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng chi tiết"
              className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Body Content */}
        <div
          style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
          className="p-5 sm:p-7 space-y-4 sm:space-y-5"
        >
          <h3
            id="detail-info-modal-title"
            className="text-xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-snug text-balance"
          >
            {vn(data.title)}
          </h3>

          {/* Structured Metadata Table */}
          {data.meta && data.meta.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl bg-[#F0F8FF]/70 border border-[#BAE6FD]/70 p-4">
              {data.meta.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0284C7] block">
                    {item.label}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-[#0F172A] block leading-snug">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Description / Paragraphs */}
          {data.description && (
            <p className="text-base sm:text-[17px] text-[#334155] leading-relaxed">
              {data.description}
            </p>
          )}

          {data.paragraphs && data.paragraphs.length > 0 && (
            <div className="space-y-3 text-base sm:text-[17px] text-[#334155] leading-relaxed">
              {data.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          )}

          {/* Bullet Points */}
          {data.points && data.points.length > 0 && (
            <div className="space-y-2.5 pt-1">
              <div className="text-[13px] font-mono font-bold uppercase tracking-wider text-[#075985]">
                Nội dung chi tiết
              </div>
              <ul className="space-y-2">
                {data.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-base text-[#334155] leading-relaxed">
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Highlight Callout */}
          {data.highlight && (
            <div className="rounded-xl bg-[#F0F8FF] border border-[#BAE6FD] px-4 py-3 text-sm sm:text-base font-semibold text-[#075985]">
              {data.highlight}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm sm:text-base font-semibold transition cursor-pointer"
            >
              Đóng
            </button>
            {data.secondaryAction && renderActionButton(data.secondaryAction, false)}
            {data.primaryAction && renderActionButton(data.primaryAction, true)}
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};
