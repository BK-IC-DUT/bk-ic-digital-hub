// BK-IC Tab 2: Workshop thường niên (Workshops)
// Featured workshop, search & filter grid, live registration modal & archive
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../../../components/effects/ScrollReveal';
import { WorkshopRegisterModal } from '../../../components/activities/WorkshopRegisterModal';
import { DetailInfoModal, type DetailInfoData } from '../../../components/common/DetailInfoModal';
import { vn } from '../../../utils/vietnameseTypography';
import { WORKSHOPS_DATA, type WorkshopItem } from '../../../data/activitiesData';

export const WorkshopsTab: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [registeringWorkshop, setRegisteringWorkshop] = useState<WorkshopItem | null>(null);
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkshopItem | null>(null);

  const featuredWorkshop = WORKSHOPS_DATA[0];

  const filteredWorkshops = WORKSHOPS_DATA.filter((ws) => {
    const matchFilter = filter === 'all' || ws.status === filter;
    const matchSearch =
      ws.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ws.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ws.speaker.toLowerCase().includes(searchTerm.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* SECTION 1: WORKSHOP NỔI BẬT (FEATURED ASYMMETRIC CARD) */}
      {featuredWorkshop && (
        <ScrollReveal direction="up" distance={20} duration={0.65}>
          <div className="relative overflow-hidden rounded-3xl border border-sky-200/90 bg-gradient-to-br from-sky-50/50 via-white to-blue-50/40 p-6 sm:p-8 lg:p-10 shadow-md shadow-sky-500/5 hover:border-[#38BDF8] transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Image Cover */}
              <div className="lg:col-span-5 relative group overflow-hidden rounded-2xl shadow-sm aspect-16/10 lg:aspect-4/3 bg-slate-100">
                <img
                  src={featuredWorkshop.coverImage}
                  alt={featuredWorkshop.title}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold bg-[#0284C7] text-white shadow-xs">
                    <span>WORKSHOP NỔI BẬT</span>
                  </span>
                </div>
              </div>

              {/* Right Column: Information & Actions */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="px-3 py-1 rounded-full bg-sky-100 text-[#075985] font-bold">
                    {featuredWorkshop.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                    • Mở đơn tham dự miễn phí
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] leading-snug text-balance">
                  {vn(featuredWorkshop.title)}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal line-clamp-2 max-w-2xl text-pretty">
                  {featuredWorkshop.summary}
                </p>

                {/* Metadata Details */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100 text-sm text-slate-600">
                  <span className="font-mono text-slate-500">{featuredWorkshop.date}</span>
                  <span className="text-slate-300">•</span>
                  <span className="font-semibold text-slate-800">{featuredWorkshop.speaker}</span>
                </div>

                {/* CTAs */}
                <div className="pt-3 flex flex-wrap items-center gap-3">
                  {featuredWorkshop.status === 'upcoming' && featuredWorkshop.registrationOpen ? (
                    <button
                      onClick={() => setRegisteringWorkshop(featuredWorkshop)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs"
                    >
                      <span>Đăng ký tham gia ngay</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-semibold text-sm border border-slate-200">
                      <span>Sự kiện đã diễn ra</span>
                    </span>
                  )}

                  <Link
                    to={`/activities/workshops/${featuredWorkshop.slug}`}
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
                  >
                    <span>Xem chi tiết nội dung</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* SECTION 2: DANH SÁCH WORKSHOP VÀ BỘ LỌC */}
      <ScrollReveal direction="up" distance={20} delay={0.08} duration={0.6}>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-slate-200/80 pb-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <button
                onClick={() => setFilter('all')}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition ${
                  filter === 'all'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({WORKSHOPS_DATA.length})
              </button>
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition ${
                  filter === 'upcoming'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Sắp diễn ra
              </button>
              <button
                onClick={() => setFilter('completed')}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition ${
                  filter === 'completed'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Đã diễn ra
              </button>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <input
                type="text"
                placeholder="Tìm theo chủ đề, diễn giả..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
              />
            </div>
          </div>

          {filteredWorkshops.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWorkshops.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setSelectedWorkshop(ws)}
                  className="group text-left flex flex-col justify-between h-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 cursor-pointer space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md">
                        {ws.category}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          ws.status === 'upcoming' ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {ws.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã diễn ra'}
                      </span>
                    </div>

                    <h4 className="text-lg font-extrabold text-[#0F172A] leading-snug group-hover:text-[#0284C7] transition line-clamp-2 text-balance">
                      {vn(ws.title)}
                    </h4>
                  </div>

                  <div className="w-full pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-sm">
                    <span className="font-mono text-xs text-slate-400">{ws.date}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7]">
                      <span>Chi tiết</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center space-y-3">
              <h4 className="text-base font-bold text-slate-700">Không tìm thấy workshop phù hợp</h4>
              <p className="text-sm text-slate-500">
                Hãy thử tìm kiếm với từ khóa khác hoặc chuyển sang chế độ xem tất cả.
              </p>
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* Workshop Detail Modal */}
      <DetailInfoModal
        data={
          selectedWorkshop
            ? ({
                eyebrow: selectedWorkshop.category,
                badge: selectedWorkshop.status === 'upcoming' ? 'Sắp diễn ra' : 'Đã diễn ra',
                title: selectedWorkshop.title,
                image: selectedWorkshop.coverImage,
                description: selectedWorkshop.fullDesc || selectedWorkshop.summary,
                meta: [
                  { label: 'Thời gian', value: `${selectedWorkshop.date}${selectedWorkshop.time ? ` (${selectedWorkshop.time})` : ''}` },
                  { label: 'Diễn giả', value: selectedWorkshop.speaker },
                  { label: 'Địa điểm', value: selectedWorkshop.location }
                ],
                primaryAction:
                  selectedWorkshop.status === 'upcoming' && selectedWorkshop.registrationOpen
                    ? {
                        label: 'Đăng ký tham gia',
                        onClick: () => {
                          const target = selectedWorkshop;
                          setSelectedWorkshop(null);
                          setRegisteringWorkshop(target);
                        }
                      }
                    : {
                        label: 'Mở trang chi tiết',
                        to: `/activities/workshops/${selectedWorkshop.slug}`
                      },
                secondaryAction:
                  selectedWorkshop.status === 'upcoming' && selectedWorkshop.registrationOpen
                    ? {
                        label: 'Xem chi tiết nội dung',
                        to: `/activities/workshops/${selectedWorkshop.slug}`
                      }
                    : undefined
              } satisfies DetailInfoData)
            : null
        }
        onClose={() => setSelectedWorkshop(null)}
      />

      {/* Workshop Registration Modal */}
      {registeringWorkshop && (
        <WorkshopRegisterModal
          isOpen={!!registeringWorkshop}
          onClose={() => setRegisteringWorkshop(null)}
          workshopId={registeringWorkshop.id}
          workshopTitle={registeringWorkshop.title}
        />
      )}
    </div>
  );
};

export default WorkshopsTab;

