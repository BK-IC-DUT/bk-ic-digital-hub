// BK-IC Digital Hub — Antigravity-Inspired Airy Editorial Gallery for Featured Activities
// Large breathing photography frames, kinetic spring hover lift, title below photo, click opens Portal Modal
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HOME_ACTIVITIES_DATA, type ActivityItem } from '../../data/homeData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

interface FeaturedActivitiesSectionProps {
  items?: ActivityItem[];
}

export const FeaturedActivitiesSection: React.FC<FeaturedActivitiesSectionProps> = ({
  items = HOME_ACTIVITIES_DATA
}) => {
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);
  const featuredItems = items.filter((act) => act.featured).slice(0, 4);

  const modalData: DetailInfoData | null = selectedActivity
    ? {
        eyebrow: selectedActivity.category,
        badge: selectedActivity.date,
        title: selectedActivity.title,
        image: selectedActivity.image,
        description: selectedActivity.description,
        highlight: selectedActivity.outcomes,
        meta: [
          { label: 'Thời gian', value: selectedActivity.date },
          ...(selectedActivity.location ? [{ label: 'Địa điểm', value: selectedActivity.location }] : []),
          ...(selectedActivity.organizers ? [{ label: 'Vai trò & Đơn vị thực hiện', value: selectedActivity.organizers }] : [])
        ],
        primaryAction: {
          label: 'Mở trang chi tiết',
          to: selectedActivity.detailUrl
        }
      }
    : null;

  return (
    <section
      id="activities"
      className="relative py-14 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24 border-t border-slate-200/70"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-14">
        <div className="space-y-2 sm:space-y-3 max-w-2xl">
          <span className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            Dấu ấn thực tế
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-[48px] font-black tracking-[-0.03em] leading-[1.12] text-[#0F172A] text-balance">
            Hoạt động Nổi bật
          </h2>
        </div>

        <Link
          to="/activities"
          className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-[#0284C7] sm:text-[#0F172A] hover:text-[#0284C7] transition group shrink-0 pb-1"
        >
          <span>Khám phá tất cả hoạt động</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      {/* Airy 2-Column Editorial Photo Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8 sm:gap-y-12">
        {featuredItems.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -6 }}
            onClick={() => setSelectedActivity(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedActivity(item);
              }
            }}
            className="group cursor-pointer space-y-3 sm:space-y-4"
          >
            <div className="relative aspect-[16/10] w-full rounded-2xl sm:rounded-[28px] overflow-hidden bg-[#F0F8FF] border border-slate-200/80 shadow-sm group-hover:shadow-xl group-hover:shadow-sky-900/10 transition-shadow duration-300">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            </div>

            <div className="px-0.5 sm:px-1 space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-base font-medium text-slate-500">
                <span className="text-[#0284C7] font-semibold">{item.category}</span>
                <span>•</span>
                <span className="font-mono">{item.date}</span>
              </div>

              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <h3 className="text-lg sm:text-2xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(item.title)}
                </h3>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all text-base sm:text-lg font-semibold shrink-0 pt-0.5">
                  →
                </span>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      <DetailInfoModal data={modalData} onClose={() => setSelectedActivity(null)} />
    </section>
  );
};
