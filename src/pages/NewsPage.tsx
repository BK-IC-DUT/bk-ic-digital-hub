// BK-IC News & Verified Press Hub (Minimalist Title-Only Archive + Click-to-Open Detail Modal)
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { usePublishedNews, parseNewsDate } from '../hooks/usePublishedNews';
import { PageHeroBanner } from '../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../components/layout/PageContentCanvas';
import { ScrollReveal } from '../components/effects/ScrollReveal';
import { DetailInfoModal, type DetailInfoData } from '../components/common/DetailInfoModal';
import { vn } from '../utils/vietnameseTypography';
import { X } from 'lucide-react';

export const NewsPage: React.FC = () => {
  const { articles: pressArticles } = useApp();
  const news = usePublishedNews();

  // Club news (CMS / fanpage) and press articles share one list, newest first
  const articles = useMemo(() => {
    const fromNews = news.map((n) => ({
      id: n.id,
      title: n.title,
      summary: n.description,
      contentType: n.category as string,
      publishedAt: n.publishedAt,
      sourceName: n.source || 'BK-IC',
      sourceUrl: n.detailUrl || n.sourceUrl || '',
      keyDetails: undefined as string[] | undefined,
      image: n.image as string | undefined
    }));
    const fromPress = pressArticles.map((a) => ({ ...a, image: undefined as string | undefined }));
    return [...fromNews, ...fromPress].sort(
      (a, b) => parseNewsDate(b.publishedAt) - parseNewsDate(a.publishedAt)
    );
  }, [news, pressArticles]);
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
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài viết, nguồn phát hành..."
              className="w-full pl-4 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 text-sm sm:text-base text-[#0F172A] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0284C7]/20 focus:border-[#0284C7]"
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
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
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
                  className={`px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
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
            <div className="text-base font-bold text-[#0F172A]">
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
                      image: art.image,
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
                      <span className="font-mono text-xs font-bold text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] px-2 py-0.5 rounded">
                        {art.contentType}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[13px] font-mono text-slate-400">
                        <span>{art.publishedAt}</span>
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug line-clamp-2">
                      {vn(art.title)}
                    </h2>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-sm">
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold truncate">
                      <span className="truncate">{art.sourceName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#0284C7] shrink-0">
                      <span>Chi tiết</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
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
