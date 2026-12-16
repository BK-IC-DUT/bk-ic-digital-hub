// BK-IC Digital Hub — Google DeepMind / Antigravity Typographic Editorial News Feed
// Clean 1px hairline-divided rows, large readable titles, subtle hover slide, click opens Portal Modal
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';
import { HOME_NEWS_DATA, type NewsItem } from '../../data/homeData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface NewsSectionProps {
  items?: NewsItem[];
}

function parseDateToTimestamp(dateStr: string): number {
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    const d = new Date(year, month, day);
    if (!isNaN(d.getTime())) return d.getTime();
  }
  return 0;
}

export const NewsSection: React.FC<NewsSectionProps> = ({ items = HOME_NEWS_DATA }) => {
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const sortedItems = useMemo(() => {
    return [...items]
      .sort((a, b) => parseDateToTimestamp(b.publishedAt) - parseDateToTimestamp(a.publishedAt))
      .slice(0, 5);
  }, [items]);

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
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24 border-t border-slate-200/70"
    >
      <div className="absolute top-1/4 -right-24 w-[600px] pointer-events-none -z-10 opacity-15">
        <GlowingLightTrails variant="section-flow" />
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
        <div className="space-y-3">
          <span className="text-sm sm:text-base font-mono font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
            Bản tin BK-IC
          </span>
          <h2 className="text-4xl sm:text-6xl font-black tracking-[-0.03em] leading-[1.08] text-[#0F172A]">
            Tin tức Mới nhất
          </h2>
        </div>

        <Link
          to="/news"
          className="inline-flex items-center gap-1.5 text-base sm:text-lg font-semibold text-[#0F172A] hover:text-[#0284C7] transition group shrink-0 pb-1"
        >
          <span>Xem tất cả bài viết</span>
          <ArrowUpRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      {/* Pure Editorial Hairline List */}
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
            className="group w-full text-left py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center hover:bg-[#F0F8FF]/50 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-2xl transition-colors cursor-pointer"
          >
            {/* Meta (3 cols) */}
            <div className="md:col-span-3 flex items-center md:flex-col md:items-start gap-3 md:gap-1">
              <span className="text-sm sm:text-base font-mono text-slate-400">
                {story.publishedAt}
              </span>
              <span className="text-sm font-semibold text-[#0284C7]">
                {story.category}
              </span>
            </div>

            {/* Large Readable Headline (7 cols) */}
            <div className="md:col-span-7">
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                {story.title}
              </h3>
            </div>

            {/* Thumbnail & Glide Arrow (2 cols) */}
            <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-4">
              <div className="w-20 h-14 rounded-xl overflow-hidden bg-[#F0F8FF] shrink-0 hidden sm:block">
                {!imageErrorMap[story.id] ? (
                  <img
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    onError={() => handleImageError(story.id)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#0284C7]/40">
                    <Newspaper className="w-5 h-5" />
                  </div>
                )}
              </div>
              <span className="h-9 w-9 rounded-full border border-slate-200 group-hover:border-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white text-slate-400 flex items-center justify-center transition shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      <DetailInfoModal data={modalData} onClose={() => setSelectedNews(null)} />
    </section>
  );
};
