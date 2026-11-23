// BK-IC Digital Hub — Minimalist News & Announcements Section (Title-Only Surface + Click-to-Open Detail Modal)
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Newspaper,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { ScrollReveal } from '../effects/ScrollReveal';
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

const CATEGORY_BADGE: Record<string, string> = {
  'Thành tựu': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Cuộc thi': 'bg-amber-50 text-amber-700 border-amber-200',
  'Hoạt động CLB': 'bg-[#F0F8FF] text-[#075985] border-[#BAE6FD]',
  'Tin tức CLB': 'bg-[#E0F2FE] text-[#075985] border-[#7DD3FC]',
  'Workshop': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Hợp tác': 'bg-sky-50 text-[#0284C7] border-sky-200'
};

export const NewsSection: React.FC<NewsSectionProps> = ({ items = HOME_NEWS_DATA }) => {
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const sortedItems = useMemo(() => {
    return [...items]
      .sort((a, b) => parseDateToTimestamp(b.publishedAt) - parseDateToTimestamp(a.publishedAt))
      .slice(0, 5);
  }, [items]);

  const leadStory = sortedItems[0];
  const secondaryStories = sortedItems.slice(1);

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
      className="relative py-14 sm:py-18 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Subtle Light Trail Flow */}
      <div className="absolute top-1/4 -right-24 w-[600px] pointer-events-none -z-10 opacity-30">
        <GlowingLightTrails variant="section-flow" />
      </div>

      {/* 1. Section Header */}
      <ScrollReveal direction="up" distance={16} duration={0.5}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/90">
          <SectionHeading
            eyebrow="04 / BẢN TIN & THÔNG BÁO"
            title="Tin tức Mới nhất"
          />

          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0284C7] hover:text-[#075985] transition shrink-0 pb-1 group"
          >
            <span>Kho thông cáo</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* 2. Live Bulletin Bar */}
      {sortedItems.length > 0 && (
        <ScrollReveal direction="up" distance={12} delay={0.05} duration={0.45}>
          <button
            type="button"
            onClick={() => setSelectedNews(sortedItems[0])}
            className="mt-6 w-full text-left rounded-xl bg-[#071936] hover:bg-[#0A2247] text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-slate-800 transition cursor-pointer"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0284C7] text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                <span>MỚI NHẤT</span>
              </span>
              <span className="text-xs sm:text-sm font-semibold text-white truncate">
                {sortedItems[0].title}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#38BDF8] shrink-0">
              <span>Xem</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </ScrollReveal>
      )}

      {/* 3. Asymmetric 7/5 Title-Only Magazine Grid */}
      <div className="mt-6 sm:mt-8">
        {sortedItems.length > 0 && leadStory ? (
          <div className="grid grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT: Lead Story (Title + Visual only) */}
            <div className="col-span-12 lg:col-span-7">
              <ScrollReveal direction="up" distance={18} duration={0.55}>
                <button
                  type="button"
                  onClick={() => setSelectedNews(leadStory)}
                  className="group w-full text-left block rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-lg hover:shadow-sky-900/5 transition-all duration-300 overflow-hidden cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {!imageErrorMap[leadStory.id] ? (
                      <img
                        src={leadStory.image}
                        alt={leadStory.title}
                        loading="lazy"
                        onError={() => handleImageError(leadStory.id)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#075985] text-white">
                        <Newspaper className="w-12 h-12 opacity-30" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                    <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[#0284C7] text-white text-[10px] font-mono font-bold uppercase tracking-wider">
                        Tiêu điểm
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold border bg-white/95 ${
                          CATEGORY_BADGE[leadStory.category] || 'text-[#075985] border-slate-200'
                        }`}
                      >
                        {leadStory.category}
                      </span>
                    </div>

                    <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-[#38BDF8]" />
                        <span>{leadStory.publishedAt}</span>
                      </span>
                      <span className="h-8 w-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-[#0284C7] transition">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                    <h3 className="text-lg sm:text-xl font-black text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                      {leadStory.title}
                    </h3>
                  </div>
                </button>
              </ScrollReveal>
            </div>

            {/* RIGHT: Title-Only News Feed (5 cols) */}
            <div className="col-span-12 lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
              {secondaryStories.map((story) => {
                const badgeClass =
                  CATEGORY_BADGE[story.category] || 'bg-[#F0F8FF] text-[#075985] border-[#BAE6FD]';
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setSelectedNews(story)}
                    className="group w-full text-left flex items-center gap-4 p-4 hover:bg-[#F0F8FF]/60 transition-colors cursor-pointer"
                  >
                    <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      {!imageErrorMap[story.id] ? (
                        <img
                          src={story.image}
                          alt={story.title}
                          loading="lazy"
                          onError={() => handleImageError(story.id)}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Newspaper className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${badgeClass}`}
                        >
                          {story.category}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400">
                          {story.publishedAt}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors line-clamp-2 leading-snug">
                        {story.title}
                      </h4>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-2">
            <Newspaper className="w-7 h-7 text-[#0284C7] mx-auto" />
            <h3 className="text-sm font-bold text-[#0F172A]">Chưa có bản tin mới</h3>
          </div>
        )}
      </div>

      {/* 4. Minimal Fanpage Channel Link */}
      {sortedItems.length > 0 && (
        <div className="mt-7 flex justify-end">
          <a
            href="https://www.facebook.com/dut.bkic"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0284C7] text-[#075985] text-xs font-bold transition"
          >
            <span>Theo dõi Fanpage BK-IC</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#0284C7]" />
          </a>
        </div>
      )}

      <DetailInfoModal data={modalData} onClose={() => setSelectedNews(null)} />
    </section>
  );
};
