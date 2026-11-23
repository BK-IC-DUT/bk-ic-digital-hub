// BK-IC Digital Hub — Minimalist Featured Activities Cards (Title-Only Surface + Click-to-Open Detail Modal)
import React, { useState } from 'react';
import { Calendar, ArrowUpRight, Sparkles, Image as ImageIcon } from 'lucide-react';
import type { ActivityItem } from '../../data/homeData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface ActivityCardProps {
  item: ActivityItem;
  variant?: 'lead' | 'compact';
}

export const ActivityCard: React.FC<ActivityCardProps> = ({ item, variant = 'compact' }) => {
  const [imageError, setImageError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const detailData: DetailInfoData | null = modalOpen
    ? {
        eyebrow: item.category,
        badge: item.date,
        title: item.title,
        image: !imageError ? item.image : undefined,
        description: item.description,
        highlight: item.outcomes,
        meta: [
          { label: 'Thời gian', value: item.date },
          ...(item.location ? [{ label: 'Địa điểm', value: item.location }] : []),
          ...(item.organizers ? [{ label: 'Đơn vị thực hiện', value: item.organizers }] : [])
        ],
        primaryAction: {
          label: 'Mở trang chi tiết',
          to: item.detailUrl
        }
      }
    : null;

  if (variant === 'lead') {
    return (
      <>
        <article
          onClick={() => setModalOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setModalOpen(true);
            }
          }}
          className="h-full min-h-[340px] sm:min-h-[400px] rounded-2xl overflow-hidden relative group border border-slate-200 bg-[#060C1A] hover:border-[#0284C7] transition-all duration-300 flex flex-col justify-end p-6 sm:p-8 text-white cursor-pointer text-left"
          aria-label={`Xem chi tiết hoạt động: ${item.title}`}
        >
          <div className="absolute inset-0 w-full h-full overflow-hidden bg-slate-900">
            {!imageError ? (
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#075985] text-slate-300 p-8">
                <ImageIcon className="w-10 h-10 text-white/30 mb-2" />
                <span className="text-xs font-mono">BK-IC Activity</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F] via-[#050C1F]/60 to-transparent pointer-events-none" />
          </div>

          <div className="relative z-10 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#0284C7] text-white uppercase">
                <Sparkles className="w-3 h-3 text-[#BAE6FD]" />
                <span>Tiêu điểm</span>
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-white/15 backdrop-blur-md border border-white/15 text-slate-100">
                {item.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-300">
                <Calendar className="w-3 h-3 text-[#38BDF8]" />
                <span>{item.date}</span>
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <h3 className="text-xl sm:text-2xl font-black text-white leading-snug group-hover:text-[#BAE6FD] transition-colors">
                {item.title}
              </h3>
              <span className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-[#38BDF8] group-hover:text-[#050C1F] transition shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        </article>

        <DetailInfoModal data={detailData} onClose={() => setModalOpen(false)} />
      </>
    );
  }

  // Supporting / Compact Variant (Title-only)
  return (
    <>
      <article
        onClick={() => setModalOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setModalOpen(true);
          }
        }}
        className="group rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 overflow-hidden flex items-stretch cursor-pointer text-left"
        aria-label={`Xem chi tiết hoạt động: ${item.title}`}
      >
        <div className="w-28 sm:w-32 relative overflow-hidden bg-slate-100 shrink-0">
          {!imageError ? (
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#F0F8FF] text-slate-400">
              <ImageIcon className="w-5 h-5 text-[#0284C7]/40" />
            </div>
          )}
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD]">
              {item.category}
            </span>
            <span className="text-[11px] font-mono text-slate-400">{item.date}</span>
          </div>

          <h4 className="text-sm sm:text-[15px] font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors line-clamp-2 leading-snug">
            {item.title}
          </h4>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0284C7]">
            <span>Xem chi tiết</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </article>

      <DetailInfoModal data={detailData} onClose={() => setModalOpen(false)} />
    </>
  );
};
