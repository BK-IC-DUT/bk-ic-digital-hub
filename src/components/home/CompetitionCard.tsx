// BK-IC Digital Hub — Minimalist Competition Card (Title-Only Surface + Click-to-Open Detail Modal)
import React, { useState } from 'react';
import { Trophy, ArrowUpRight, Clock } from 'lucide-react';
import type { CompetitionItem } from '../../data/homeData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface CompetitionCardProps {
  item: CompetitionItem;
}

const STATUS_CONFIG: Record<
  CompetitionItem['status'],
  { label: string; bg: string; dot: string }
> = {
  ongoing: {
    label: 'Đang diễn ra',
    bg: 'bg-emerald-600 text-white',
    dot: 'bg-white animate-pulse'
  },
  upcoming: {
    label: 'Sắp diễn ra',
    bg: 'bg-[#0284C7] text-white',
    dot: 'bg-[#BAE6FD]'
  },
  completed: {
    label: 'Đã kết thúc',
    bg: 'bg-slate-800/90 text-slate-200',
    dot: 'bg-slate-400'
  }
};

export const CompetitionCard: React.FC<CompetitionCardProps> = ({ item }) => {
  const [imageError, setImageError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG['upcoming'];

  const detailData: DetailInfoData | null = modalOpen
    ? {
        eyebrow: item.field || 'Cuộc thi',
        badge: item.statusLabel || statusInfo.label,
        title: item.title,
        image: !imageError ? item.image : undefined,
        description: item.description,
        meta: [
          { label: 'Thời gian', value: `${item.startDate} – ${item.endDate}` },
          ...(item.registrationDeadline ? [{ label: 'Hạn đăng ký', value: item.registrationDeadline }] : []),
          ...(item.level ? [{ label: 'Cấp độ', value: item.level }] : []),
          ...(item.scale ? [{ label: 'Quy mô', value: item.scale }] : []),
          ...(item.prizePool ? [{ label: 'Giải thưởng', value: item.prizePool }] : [])
        ],
        primaryAction: {
          label: 'Trang chi tiết cuộc thi',
          to: item.detailUrl
        },
        secondaryAction: item.infoUrl
          ? {
              label: 'Nguồn thông tin',
              href: item.infoUrl
            }
          : undefined
      }
    : null;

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
        className="h-full flex flex-col rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] hover:shadow-lg hover:shadow-sky-900/5 transition-all duration-200 group overflow-hidden cursor-pointer text-left"
        aria-label={`Xem chi tiết cuộc thi: ${item.title}`}
      >
        {/* 16:9 Image */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
          {!imageError ? (
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#F0F8FF] text-slate-400 p-4">
              <Trophy className="w-8 h-8 text-[#0284C7]/40 mb-1.5" />
              <span className="text-xs font-mono text-slate-500">BK-IC Competition</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20 pointer-events-none" />

          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-semibold shadow-xs ${statusInfo.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
              <span>{item.statusLabel || statusInfo.label}</span>
            </span>
            {item.level && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-white/95 text-[#075985]">
                {item.level}
              </span>
            )}
          </div>
        </div>

        {/* Minimal Title-Only Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-2">
            {item.title}
          </h3>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 truncate">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{item.startDate}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-[#0284C7] shrink-0">
              <span>Chi tiết</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </span>
          </div>
        </div>
      </article>

      <DetailInfoModal data={detailData} onClose={() => setModalOpen(false)} />
    </>
  );
};
