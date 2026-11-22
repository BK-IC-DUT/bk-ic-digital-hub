// BK-IC Digital Hub — News & Announcements Section Component
// Modern Editorial Magazine & Dynamic Announcement Stream Architecture
// Redesigned with Live Bulletin Ticker, Asymmetric Hero Feature, Category Filters & Micro-Interactions
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  ArrowRight, 
  ArrowUpRight, 
  Sparkles, 
  Radio, 
  Newspaper, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { ScrollReveal } from '../effects/ScrollReveal';
import { GlowingLightTrails } from '../effects/GlowingLightTrails';
import { HOME_NEWS_DATA, type NewsItem } from '../../data/homeData';

interface NewsSectionProps {
  items?: NewsItem[];
}

/**
 * Parses date string in "DD/MM/YYYY" format to a timestamp for accurate descending sort.
 */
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

const CATEGORY_STYLES: Record<
  string,
  { badge: string; dot: string; border: string; glow: string }
> = {
  'Thành tựu': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    dot: 'bg-emerald-500',
    border: 'hover:border-emerald-400/80',
    glow: 'from-emerald-500/10 to-transparent'
  },
  'Cuộc thi': {
    badge: 'bg-amber-50 text-amber-800 border-amber-200/80',
    dot: 'bg-amber-500',
    border: 'hover:border-amber-400/80',
    glow: 'from-amber-500/10 to-transparent'
  },
  'Tin tức CLB': {
    badge: 'bg-blue-50 text-[#1749B5] border-blue-200/80',
    dot: 'bg-[#1749B5]',
    border: 'hover:border-[#1749B5]/70',
    glow: 'from-blue-500/10 to-transparent'
  },
  'Hoạt động CLB': {
    badge: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dot: 'bg-sky-500',
    border: 'hover:border-sky-400/80',
    glow: 'from-sky-500/10 to-transparent'
  },
  'Sự kiện': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    dot: 'bg-indigo-500',
    border: 'hover:border-indigo-400/80',
    glow: 'from-indigo-500/10 to-transparent'
  },
  'Workshop': {
    badge: 'bg-purple-50 text-purple-700 border-purple-200/80',
    dot: 'bg-purple-500',
    border: 'hover:border-purple-400/80',
    glow: 'from-purple-500/10 to-transparent'
  }
};

export const NewsSection: React.FC<NewsSectionProps> = ({ items = HOME_NEWS_DATA }) => {
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});

  // Sort descending by publishedAt (newest first)
  const sortedItems = useMemo(() => {
    return [...items].sort(
      (a, b) => parseDateToTimestamp(b.publishedAt) - parseDateToTimestamp(a.publishedAt)
    );
  }, [items]);

  // The primary headline story (featured lead) and secondary stream stories
  const leadStory = sortedItems[0];
  const secondaryStories = sortedItems.slice(1, 5);

  const handleImageError = (id: string) => {
    setImageErrorMap((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="news" className="relative pt-6 sm:pt-8 pb-14 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
      {/* Floating Wave Light Trails Backdrop */}
      <div className="absolute top-1/4 -left-20 w-[600px] pointer-events-none -z-10 opacity-55">
        <GlowingLightTrails variant="section-flow" />
      </div>

      {/* Subtle Ambient Radial Glow */}
      <div className="absolute top-1/3 -right-28 w-[520px] h-[520px] bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12),transparent_70%)] pointer-events-none -z-10" />

      {/* ===================================================================== */}
      {/* 1. TOP LIVE ANNOUNCEMENT TICKER (DẢI THÔNG BÁO TRỰC TIẾP)             */}
      {/* ===================================================================== */}
      {sortedItems.length > 0 && (
        <ScrollReveal direction="down" distance={12} duration={0.5}>
          <div className="mb-8">
            <div className="relative rounded-2xl bg-gradient-to-r from-slate-900 via-[#0A1638] to-slate-900 p-3 sm:p-3.5 text-white shadow-lg shadow-blue-950/10 border border-white/10 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Subtle Ambient Glow */}
              <div className="absolute top-0 left-1/4 w-48 h-full bg-gradient-to-r from-sky-400/20 to-transparent blur-xl pointer-events-none" />

              {/* Left: Live Pulse Tag + Headline */}
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 text-[11px] font-bold tracking-wide uppercase font-mono shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-ping" />
                  <span>MỚI NHẤT</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <span className="text-xs sm:text-sm font-semibold text-white/95 truncate">
                    {sortedItems[0].title}
                  </span>
                  <span className="hidden md:inline-block text-[11px] font-mono text-slate-400 shrink-0">
                    • {sortedItems[0].publishedAt}
                  </span>
                </div>
              </div>

              {/* Right: Direct Action Link */}
              <div className="shrink-0 flex items-center justify-end sm:pl-3 border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0">
                <a
                  href={sortedItems[0].detailUrl}
                  target={sortedItems[0].detailUrl.startsWith('http') ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#38BDF8] hover:text-white transition-colors group/link"
                >
                  <span>Xem chi tiết</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* ===================================================================== */}
      {/* 2. SECTION HEADER                                                     */}
      {/* ===================================================================== */}
      <ScrollReveal direction="up" distance={20} duration={0.6}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
          <SectionHeading
            eyebrow="BẢN TIN BK-IC"
            title="Bản tin &amp; Thông báo"
            subtitle="Cập nhật những hoạt động đổi mới sáng tạo, sự kiện nổi bật và kết quả đáng tự hào từ BK-IC."
          />
          <Link
            to="/activities"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1749B5] hover:text-[#0284C7] transition-colors group shrink-0 pb-1"
          >
            <span>Tất cả bài viết</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* ===================================================================== */}
      {/* 3. ASYMMETRIC EDITORIAL SHOWCASE (LEAD HERO + CURATED STREAM)        */}
      {/* ===================================================================== */}
      <div className="mt-8 sm:mt-10">
        {sortedItems.length > 0 && leadStory ? (
          <div className="grid grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* --------------------------------------------------------------- */}
            {/* LEFT: THE LEAD EDITORIAL HERO CARD (7 COLS ON DESKTOP)          */}
            {/* --------------------------------------------------------------- */}
            <div className="col-span-12 lg:col-span-7">
              <ScrollReveal direction="up" distance={24} duration={0.65}>
                <a
                  href={leadStory.detailUrl}
                  target={leadStory.detailUrl.startsWith('http') ? '_blank' : '_self'}
                  rel="noopener noreferrer"
                  className="group block relative rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:shadow-2xl hover:shadow-sky-500/10 hover:border-[#0284C7]/80 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                >
                  {/* Visual Image Header */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    {!imageErrorMap[leadStory.id] ? (
                      <img
                        src={leadStory.image}
                        alt={leadStory.title}
                        loading="lazy"
                        onError={() => handleImageError(leadStory.id)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 via-indigo-950 to-slate-900 text-white">
                        <Newspaper className="w-16 h-16 opacity-30" />
                      </div>
                    )}

                    {/* Gradient Overlay for Text Legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity" />

                    {/* Top Floating Badges */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#1749B5] text-[11px] font-bold shadow-sm">
                        <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>TIÊU ĐIỂM</span>
                      </div>

                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border backdrop-blur-md bg-white/90 ${
                          CATEGORY_STYLES[leadStory.category]?.badge || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {leadStory.category}
                      </span>
                    </div>

                    {/* Bottom Metadata Pill on Image */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white/90 z-10">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Calendar className="w-3.5 h-3.5 text-sky-300" />
                          <span>{leadStory.publishedAt}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-white/75">
                          <Clock className="w-3.5 h-3.5 text-sky-300" />
                          <span>{leadStory.readTime}</span>
                        </span>
                      </div>

                      <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-[#0284C7] group-hover:scale-110 transition-all duration-300">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {/* Editorial Body Content */}
                  <div className="p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-3">
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 group-hover:text-[#1749B5] transition-colors leading-tight">
                        {leadStory.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {leadStory.description}
                      </p>
                    </div>

                    {/* Article Footer Row */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-slate-400 font-mono">
                        Nguồn: {leadStory.source}
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1749B5] group-hover:text-[#0284C7] transition-colors">
                        <span>Đọc toàn bộ bài viết</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </a>
              </ScrollReveal>
            </div>

            {/* --------------------------------------------------------------- */}
            {/* RIGHT: CURATED EDITORIAL STREAM (5 COLS ON DESKTOP)             */}
            {/* --------------------------------------------------------------- */}
            <div className="col-span-12 lg:col-span-5 flex flex-col gap-4">
              {secondaryStories.length > 0 ? (
                secondaryStories.map((story, index) => {
                  const style = CATEGORY_STYLES[story.category] || CATEGORY_STYLES['Sự kiện'];

                  return (
                    <ScrollReveal
                      key={story.id}
                      direction="left"
                      distance={20}
                      delay={0.1 * index}
                      duration={0.5}
                    >
                      <a
                        href={story.detailUrl}
                        target={story.detailUrl.startsWith('http') ? '_blank' : '_self'}
                        rel="noopener noreferrer"
                        className={`group relative rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-lg ${style.border} transition-all duration-300 flex items-center gap-4 sm:gap-5 overflow-hidden`}
                      >
                        {/* Left Side Accent Line */}
                        <div
                          className={`absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b ${
                            style.badge.includes('amber')
                              ? 'from-amber-400 to-amber-600'
                              : style.badge.includes('emerald')
                              ? 'from-emerald-400 to-emerald-600'
                              : style.badge.includes('indigo')
                              ? 'from-indigo-400 to-indigo-600'
                              : 'from-[#1749B5] to-[#38BDF8]'
                          } opacity-0 group-hover:opacity-100 transition-opacity`}
                        />

                        {/* Thumbnail Image with Zoom */}
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                          {!imageErrorMap[story.id] ? (
                            <img
                              src={story.image}
                              alt={story.title}
                              loading="lazy"
                              onError={() => handleImageError(story.id)}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                              <Newspaper className="w-8 h-8" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors" />
                        </div>

                        {/* Story Content Information */}
                        <div className="flex-1 min-w-0 space-y-2">
                          {/* Category and Read time */}
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border ${style.badge}`}
                            >
                              {story.category}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{story.readTime}</span>
                            </span>
                          </div>

                          {/* Title */}
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-[#1749B5] transition-colors line-clamp-2 leading-snug">
                            {story.title}
                          </h4>

                          {/* Date and Arrow indicator */}
                          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-0.5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#0284C7]" />
                              <span>{story.publishedAt}</span>
                            </span>

                            <span className="inline-flex items-center gap-0.5 text-[#1749B5] font-semibold opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                              <span>Xem</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      </a>
                    </ScrollReveal>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center space-y-2">
                  <Newspaper className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-semibold text-slate-600">
                    Không có tin tức khác
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Các bài viết mới sẽ được cập nhật liên tục.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-gradient-to-b from-white via-white to-blue-50/30 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1749B5] flex items-center justify-center mx-auto">
              <Newspaper className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">Chưa có bản tin nào</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Hiện tại chưa có bài viết mới. Vui lòng quay lại sau để cập nhật tin tức từ BK-IC!
            </p>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* 4. BOTTOM ACTION & FANPAGE EMBED FOOTER                               */}
      {/* ===================================================================== */}
      {sortedItems.length > 0 && (
        <ScrollReveal direction="up" distance={16} delay={0.2} duration={0.5} className="mt-10 sm:mt-12">
          <div className="rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/40 to-sky-50/50 border border-slate-200/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0284C7]" />
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  KÊNH TRUYỀN THÔNG CHÍNH THỨC BK-IC
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Toàn bộ bài viết, học bổng, sự kiện và cuộc thi được đăng tải theo thời gian thực tại Fanpage.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="https://www.facebook.com/dut.bkic"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-[#1749B5] hover:border-[#1749B5]/40 text-xs font-bold shadow-2xs hover:shadow-md transition-all duration-200"
              >
                <span>Theo dõi Fanpage BK-IC</span>
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
              </a>

              <Link
                to="/activities"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1749B5] hover:bg-[#10378C] text-white text-xs font-bold shadow-md shadow-blue-900/10 hover:shadow-lg transition-all duration-200 group"
              >
                <span>Xem tất cả hoạt động</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      )}
    </section>
  );
};
