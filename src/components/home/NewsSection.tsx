// BK-IC Digital Hub — Google DeepMind / Antigravity Typographic Editorial News Feed
// Clean 1px hairline-divided rows, large readable titles, subtle hover slide, click opens Portal Modal
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';
import { type NewsItem } from '../../data/homeData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';
import { usePublishedNews } from '../../hooks/usePublishedNews';

interface NewsSectionProps {
  items?: NewsItem[];
}

export const NewsSection: React.FC<NewsSectionProps> = ({ items: itemsProp }) => {
  const items = usePublishedNews(itemsProp);
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const sortedItems = useMemo(() => items.slice(0, 5), [items]);

  const handleImageError = (id: string) => {
    setImageErrorMap((prev) => ({ ...prev, [id]: true }));
  };

  const modalData: DetailInfoData | null = selectedNews
    ? {
        eyebrow: selectedNews.category,
        badge: selectedNews.publishedAt,
        title: selectedNews.title,
        image: !imageErrorMap[selectedNews.id] ? selectedNews.image : undefined,
        description: selectedNews.description,
        meta: [
          { label: 'Ngày đăng', value: selectedNews.publishedAt },
          ...(selectedNews.source ? [{ label: 'Nguồn', value: selectedNews.source }] : []),
          ...(selectedNews.readTime ? [{ label: 'Thời lượng đọc', value: selectedNews.readTime }] : [])
        ],
        primaryAction: {
          label: 'Mở bài viết gốc',
          href: selectedNews.detailUrl
        }
      }
    : null;

  return (
    <section
      id="news"
      className="relative py-14 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24 border-t border-slate-200/70"
    >
      <div className="absolute top-1/4 -right-24 w-[600px] pointer-events-none -z-10 opacity-15">
        <GlowingLightTrails variant="section-flow" />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-14">
        <div className="space-y-2 sm:space-y-3">
          <span className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            Bản tin BK-IC
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-[48px] font-black tracking-[-0.03em] leading-[1.12] text-[#0F172A] text-balance">
            Tin tức Mới nhất
          </h2>
        </div>

        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-[#0284C7] sm:text-[#0F172A] hover:text-[#0284C7] transition group shrink-0 pb-1"
        >
          <span>Xem tất cả bài viết</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      </div>

      {/* Pure Editorial Hairline List (Thumbnail visible on mobile too for rich scannability) */}
      <div className="border-t border-slate-200/90 divide-y divide-slate-200/90">
        {sortedItems.map((story, idx) => (
          <motion.button
            key={story.id}
            type="button"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setSelectedNews(story)}
            className="group w-full text-left py-4 sm:py-6 md:py-7 flex items-center justify-between gap-3.5 md:grid md:grid-cols-12 md:gap-6 hover:bg-[#F0F8FF]/50 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-2xl transition-colors cursor-pointer"
          >
            {/* Mobile Left Text Stack / Desktop Columns */}
            <div className="flex-1 min-w-0 md:contents space-y-1.5 md:space-y-0">
              {/* Meta (3 cols on md+) */}
              <div className="md:col-span-3 flex items-center md:flex-col md:items-start gap-2 md:gap-1">
                <span className="text-xs sm:text-sm md:text-base font-mono text-slate-400">
                  {story.publishedAt}
                </span>
                <span className="text-slate-300 md:hidden">•</span>
                <span className="text-xs sm:text-sm font-semibold text-[#0284C7] truncate">
                  {story.category}
                </span>
              </div>

              {/* Large Readable Headline (7 cols on md+) */}
              <div className="md:col-span-7">
                <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-2 md:line-clamp-none text-balance">
                  {vn(story.title)}
                </h3>
              </div>
            </div>

            {/* Thumbnail (visible on mobile & desktop) */}
            <div className="shrink-0 md:col-span-2 flex items-center justify-end">
              <div className="w-18 h-14 sm:w-20 sm:h-14 rounded-xl overflow-hidden bg-[#F0F8FF] border border-slate-200/70 shrink-0">
                {!imageErrorMap[story.id] ? (
                  <img
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    onError={() => handleImageError(story.id)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : null}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <DetailInfoModal data={modalData} onClose={() => setSelectedNews(null)} />
    </section>
  );
};
