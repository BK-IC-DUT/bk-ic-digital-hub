// BK-IC News & Verified Press Hub (Minimalist Title-Only Archive + Click-to-Open Detail Modal)
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { PageHeroBanner } from '../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../components/layout/PageContentCanvas';
import { ScrollReveal } from '../components/effects/ScrollReveal';
import { DetailInfoModal, type DetailInfoData } from '../components/common/DetailInfoModal';
import {
  ShieldCheck,
  Calendar,
  Search,
  Newspaper,
  ArrowUpRight,
  X
} from 'lucide-react';

export const NewsPage: React.FC = () => {
  const { articles } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  const contentTypes = useMemo(() => {
    return Array.from(new Set(articles.map((a) => a.contentType).filter(Boolean)));
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((art) => {
      const matchType = selectedType === 'all' || art.contentType === selectedType;
      const matchQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.sourceName.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [articles, searchQuery, selectedType]);

  return (
    <div className="min-h-screen text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985] overflow-x-clip">
      <PageHeroBanner
        breadcrumbs={[{ label: 'Tin tức & Báo chí' }]}
        eyebrow="MEDIA HUB • BK-IC DUT"
        title="Tin tức &"
        titleHighlight="Thông cáo Báo chí"
        compact={true}
      />

      <PageContentCanvas className="max-w-5xl">
        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/90">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài viết, nguồn phát hành..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-[#0F172A] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {contentTypes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedType === 'all'
                    ? 'bg-[#075985] text-white'
                    : 'bg-[#F0F8FF] text-[#075985] hover:bg-[#E0F2FE]'
                }`}
              >
                Tất cả ({articles.length})
              </button>
              {contentTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedType === type
                      ? 'bg-[#075985] text-white'
                      : 'bg-[#F0F8FF] text-[#075985] hover:bg-[#E0F2FE]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Title-Only Article Rows */}
        {filteredArticles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F0F8FF]/40 p-12 text-center space-y-2">
            <Newspaper className="h-8 w-8 text-[#0284C7] mx-auto" />
            <div className="text-sm font-bold text-[#0F172A]">
              {articles.length === 0 ? 'Chưa có bài viết trong hệ thống' : 'Không tìm thấy bài viết phù hợp'}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredArticles.map((art, idx) => (
              <ScrollReveal key={art.id} direction="up" distance={16} delay={idx * 0.06} duration={0.45}>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: art.contentType,
                      badge: art.publishedAt,
                      title: art.title,
                      description: art.summary,
                      points: art.keyDetails,
                      meta: [
                        { label: 'Ngày đăng', value: art.publishedAt },
                        { label: 'Đơn vị phát hành', value: art.sourceName }
                      ],
                      primaryAction: {
                        label: 'Truy cập nguồn phát hành gốc',
                        href: art.sourceUrl
                      }
                    })
                  }
                  className="group w-full h-full text-left rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] px-2 py-0.5 rounded">
                        {art.contentType}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                        <Calendar className="h-3 w-3 text-[#0284C7]" />
                        <span>{art.publishedAt}</span>
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-2">
                      {art.title}
                    </h2>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold truncate">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{art.sourceName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#0284C7] shrink-0">
                      <span>Chi tiết</span>
                      <ArrowUpRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              </ScrollReveal>
            ))}
          </div>
        )}
      </PageContentCanvas>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </div>
  );
};
