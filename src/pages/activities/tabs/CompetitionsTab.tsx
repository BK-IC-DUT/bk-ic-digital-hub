// BK-IC Tab 3: Cuộc thi sáng tạo (Competitions & Innovation Programs)
// Displays BK-IC flagship competitions, aggregated innovation competitions (Tháng 9 & Tháng 10/2026), filters by month & level, external info/registration links & Hall of Fame
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../../../components/effects/ScrollReveal';
import { ActivityCountdown } from '../../../components/activities/ActivityCountdown';
import { CompetitionRegisterModal } from '../../../components/activities/CompetitionRegisterModal';
import { DetailInfoModal, type DetailInfoData } from '../../../components/common/DetailInfoModal';
import { vn } from '../../../utils/vietnameseTypography';
import {
  COMPETITIONS_DATA,
  COMPETITION_HALL_OF_FAME,
  type CompetitionDetailItem,
  type CompetitionLevel
} from '../../../data/activitiesData';

const LEVEL_BADGE_STYLES: Record<CompetitionLevel, string> = {
  'Quốc Tế': 'bg-purple-50 text-purple-700 border-purple-200',
  'Quốc Gia': 'bg-rose-50 text-rose-700 border-rose-200',
  'Thành Phố': 'bg-sky-50 text-[#0284C7] border-sky-200',
  'Cấp ĐHĐN': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Cấp Trường': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Cấp Phường': 'bg-amber-50 text-amber-700 border-amber-200'
};

export const CompetitionsTab: React.FC = () => {
  const groupFilter = 'all' as 'all' | 'club' | 'thang-9' | 'thang-10-11';
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [registeringComp, setRegisteringComp] = useState<CompetitionDetailItem | null>(null);
  const [selectedComp, setSelectedComp] = useState<CompetitionDetailItem | null>(null);

  const featuredComp = COMPETITIONS_DATA.find((c) => c.featured) || COMPETITIONS_DATA[0];

  const filteredCompetitions = COMPETITIONS_DATA.filter((c) => {
    const matchGroup =
      groupFilter === 'all' ||
      (groupFilter === 'club' && c.isClubOrganized) ||
      (groupFilter === 'thang-9' && c.monthTag === 'Tháng 9/2026') ||
      (groupFilter === 'thang-10-11' && (c.monthTag === 'Tháng 10/2026' || c.monthTag === 'Tháng 11/2026'));

    const matchLevel =
      levelFilter === 'all' ||
      (levelFilter === 'local'
        ? ['Cấp ĐHĐN', 'Cấp Trường', 'Cấp Phường'].includes(c.level)
        : c.level === levelFilter);

    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.field.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.organizer.toLowerCase().includes(q) ||
      c.level.toLowerCase().includes(q);

    return matchGroup && matchLevel && matchSearch;
  });

  const clubCount = COMPETITIONS_DATA.filter((c) => c.isClubOrganized).length;
  const thang9Count = COMPETITIONS_DATA.filter((c) => c.monthTag === 'Tháng 9/2026').length;
  const thang10Count = COMPETITIONS_DATA.filter(
    (c) => c.monthTag === 'Tháng 10/2026' || c.monthTag === 'Tháng 11/2026'
  ).length;

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* SECTION 1: CUỘC THI TRỌNG ĐIỂM DO CLB BK-IC TỔ CHỨC & ĐỒNG HÀNH */}
      {featuredComp && (
        <ScrollReveal direction="up" distance={20} duration={0.65}>
          <div className="relative overflow-hidden rounded-3xl border border-sky-200/90 bg-gradient-to-br from-sky-50/60 via-white to-blue-50/50 p-6 sm:p-8 lg:p-10 shadow-md shadow-sky-500/5 hover:border-[#38BDF8] transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Clean Cover Image with Single Badge */}
              <div className="lg:col-span-5 relative group overflow-hidden rounded-2xl shadow-sm aspect-16/10 lg:aspect-4/3 bg-slate-100">
                <img
                  src={featuredComp.coverImage}
                  alt={featuredComp.title}
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-md text-xs font-mono font-bold bg-[#075985]/95 text-white shadow-xs">
                    CUỘC THI TRỌNG ĐIỂM
                  </span>
                </div>
              </div>

              {/* Right Column: Concise Title & Actions */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-md bg-white text-[#075985] font-bold border border-[#BAE6FD]">
                    {featuredComp.level}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold">
                    {featuredComp.status === 'completed' ? 'Đã kết thúc' : featuredComp.status === 'active' ? 'Đang diễn ra' : 'Sắp diễn ra'}
                  </span>
                  <span className="text-slate-500 font-medium">
                    {featuredComp.teamsCount}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] leading-snug text-balance">
                  {vn(featuredComp.title)}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed line-clamp-2 max-w-2xl text-pretty">
                  {featuredComp.summary}
                </p>

                {featuredComp.status !== 'completed' && (
                  <div className="pt-1">
                    <ActivityCountdown
                      deadlineIso={featuredComp.deadlineIso}
                      label={`Hạn nộp hồ sơ: ${featuredComp.deadline}`}
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                  {featuredComp.registrationOpen ? (
                    <button
                      onClick={() => setRegisteringComp(featuredComp)}
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs"
                    >
                      <span>Đăng ký Đội thi ngay</span>
                    </button>
                  ) : null}

                  <Link
                    to={`/activities/competitions/${featuredComp.slug}`}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs"
                  >
                    <span>Xem thể lệ &amp; Kết quả</span>
                  </Link>

                  {featuredComp.infoUrl && (
                    <a
                      href={featuredComp.infoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:border-[#0284C7] hover:text-[#0284C7] transition"
                    >
                      <span>Bài viết chính thức</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* SECTION 2: CỔNG TỔNG HỢP CUỘC THI & CHƯƠNG TRÌNH SÁNG TẠO (THÁNG 9, THÁNG 10 & TOÀN NĂM) */}
      <ScrollReveal direction="up" distance={20} delay={0.08} duration={0.6}>
        <div className="space-y-6">
          {/* Section Title */}
          <div className="space-y-1.5">
            <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider flex items-center gap-1.5">
              <span>Cổng Cơ hội Học thuật &amp; Khởi nghiệp 2026</span>
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#10182D]">
              {vn('Danh mục Chương trình & Cuộc thi Đổi mới Sáng tạo')}
            </h3>
          </div>

          {/* Filter Bar: Group Tabs + Level Pills + Search */}
          <div className="space-y-3 border-b border-slate-200/80 pb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">

              {/* Search Input */}
              <div className="relative w-full sm:max-w-xs">
                <input
                  type="text"
                  placeholder="Tìm tên cuộc thi, AI, STEAM, cấp..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-4 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
                />
              </div>
            </div>

            {/* Secondary Filter: Cấp Hoạt Động */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              <span className="text-[13px] font-semibold text-slate-400 mr-1 shrink-0">Cấp hoạt động:</span>
              {[
                { key: 'all', label: 'Tất cả cấp' },
                { key: 'Quốc Tế', label: 'Quốc Tế' },
                { key: 'Quốc Gia', label: 'Quốc Gia' },
                { key: 'Thành Phố', label: 'Thành Phố' },
                { key: 'local', label: 'Cấp ĐHĐN / Trường / Phường' }
              ].map((lvl) => (
                <button
                  key={lvl.key}
                  onClick={() => setLevelFilter(lvl.key)}
                  className={`px-3 py-1 rounded-full text-[13px] font-semibold whitespace-nowrap border transition ${
                    levelFilter === lvl.key
                      ? 'bg-sky-50 text-[#0284C7] border-[#38BDF8] font-bold'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clean 3-Data-Point Competition Cards Grid (Click opens Detail Modal) */}
          {filteredCompetitions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCompetitions.map((comp) => (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedComp(comp)}
                  className="group text-left flex flex-col justify-between h-full rounded-2xl border border-slate-200/90 bg-white overflow-hidden hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 cursor-pointer"
                >
                  <div className="w-full">
                    {/* Clean 16:9 Image with Single Level Badge */}
                    <div className="relative aspect-video overflow-hidden bg-slate-100">
                      <img
                        src={comp.coverImage}
                        alt={comp.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold border shadow-xs ${
                            LEVEL_BADGE_STYLES[comp.level] || 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {comp.level}
                        </span>
                        {comp.isClubOrganized && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#075985] text-white shadow-xs">
                            BK-IC
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Minimal Body: Title Only */}
                    <div className="p-5 space-y-2">
                      <div className="text-xs font-mono text-slate-400">
                        {comp.monthTag}
                      </div>
                      <h4 className="text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug group-hover:text-[#0284C7] transition line-clamp-2 text-balance">
                        {vn(comp.title)}
                      </h4>
                    </div>
                  </div>

                  {/* Clean Footer: Deadline + Affordance */}
                  <div className="w-full px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-sm">
                    <span className="font-mono text-xs text-slate-500 truncate">
                      Hạn: {comp.deadline}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0284C7] shrink-0">
                      <span>Chi tiết</span>
                      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-2">
              <h4 className="text-base font-bold text-slate-700">Không tìm thấy cuộc thi phù hợp</h4>
              <p className="text-sm text-slate-500">
                Thử chọn cấp hoạt động khác hoặc đổi từ khóa tìm kiếm.
              </p>
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* SECTION 3: DẤU ẤN CUỘC THI & THÀNH TÍCH (Only render when verified records exist) */}
      {COMPETITION_HALL_OF_FAME.length > 0 && (
        <ScrollReveal direction="up" distance={20} delay={0.14} duration={0.6}>
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
                Bảng Vàng Vinh Danh
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
                Dấu ấn Thành tích Sinh viên Bách khoa
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {COMPETITION_HALL_OF_FAME.map((fame, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] transition space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      {fame.award}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{fame.teamName}</span>
                  </div>

                  <h4 className="text-lg font-bold text-[#0F172A]">{fame.project}</h4>
                  <p className="text-sm text-slate-600">{fame.contest}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Competition Detail Modal */}
      <DetailInfoModal
        data={
          selectedComp
            ? ({
                eyebrow: `${selectedComp.level} • ${selectedComp.field}`,
                badge: selectedComp.monthTag,
                title: selectedComp.title,
                image: selectedComp.coverImage,
                description: selectedComp.summary,
                meta: [
                  { label: 'Thời hạn', value: selectedComp.deadlineDetails || selectedComp.deadline },
                  { label: 'Quy mô', value: selectedComp.teamsCount },
                  { label: 'Giải thưởng', value: selectedComp.prizePool },
                  { label: 'Đơn vị tổ chức', value: selectedComp.organizer }
                ],
                primaryAction: {
                  label: 'Xem thể lệ & Chi tiết',
                  to: `/activities/competitions/${selectedComp.slug}`
                },
                secondaryAction: selectedComp.externalRegUrl
                  ? { label: 'Link đăng ký / Hồ sơ', href: selectedComp.externalRegUrl }
                  : selectedComp.infoUrl
                    ? { label: 'Thông tin chính thức', href: selectedComp.infoUrl }
                    : undefined
              } satisfies DetailInfoData)
            : null
        }
        onClose={() => setSelectedComp(null)}
      />

      {/* Competition Register Modal */}
      {registeringComp && (
        <CompetitionRegisterModal
          isOpen={!!registeringComp}
          onClose={() => setRegisteringComp(null)}
          competitionId={registeringComp.id}
          competitionTitle={registeringComp.title}
        />
      )}
    </div>
  );
};

export default CompetitionsTab;
