// BK-IC Digital Hub — Bright Editorial Featured Activity Cards (Title-Only + Portal Modal)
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
          ...(item.organizers ? [{ label: 'Vai trò & Đơn vị thực hiện', value: item.organizers }] : [])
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
          className="h-full min-h-[360px] sm:min-h-[420px] rounded-3xl overflow-hidden relative group border border-[#BAE6FD] bg-white p-2 shadow-sm hover:border-[#0284C7] hover:shadow-xl hover:shadow-sky-900/10 transition-all duration-300 cursor-pointer text-left"
          aria-label={`Xem chi tiết hoạt động: ${item.title}`}
        >
          <div className="relative w-full h-full rounded-2xl overflow-hidden flex flex-col justify-end p-6 sm:p-8 text-white">
            <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#E0F2FE]">
              {!imageError ? (
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0284C7] text-white p-8">
                  <ImageIcon className="w-10 h-10 opacity-40 mb-2" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#075985]/90 via-[#075985]/35 to-transparent pointer-events-none" />
            </div>

            <div className="relative z-10 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#075985] shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Tiêu điểm</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md text-white">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{item.date}</span>
                </span>
              </div>

              <div className="flex items-end justify-between gap-4">
                <h3 className="text-xl sm:text-2xl lg:text-[26px] font-black text-white leading-snug">
                  {item.title}
                </h3>
                <span className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-white group-hover:text-[#075985] transition shrink-0">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </div>
          </div>
        </article>

        <DetailInfoModal data={detailData} onClose={() => setModalOpen(false)} />
      </>
    );
  }

  // Supporting / Compact Variant (Bright & Clean)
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
        className="group rounded-2xl border border-[#BAE6FD]/80 bg-white hover:border-[#0284C7] hover:shadow-lg hover:shadow-sky-900/5 transition-all duration-200 overflow-hidden flex items-stretch cursor-pointer text-left"
        aria-label={`Xem chi tiết hoạt động: ${item.title}`}
      >
        <div className="w-28 sm:w-36 relative overflow-hidden bg-[#F0F8FF] shrink-0">
          {!imageError ? (
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#0284C7]/40">
              <ImageIcon className="w-6 h-6" />
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD]">
              {item.category}
            </span>
            <span className="text-xs font-mono text-slate-500">{item.date}</span>
          </div>

          <h4 className="text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors line-clamp-2 leading-snug">
            {item.title}
          </h4>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7]">
            <span>Xem chi tiết</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </span>
        </div>
      </article>

      <DetailInfoModal data={detailData} onClose={() => setModalOpen(false)} />
    </>
  );
};
