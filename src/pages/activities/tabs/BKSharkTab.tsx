// BK-IC Tab 5: BK Shark Pitching Stage
// Cosmic dark stage hero, 5-stage participant roadmap, mentor council & past seasons
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../../../components/effects/ScrollReveal';
import { PartnershipRequestModal } from '../../../components/activities/PartnershipRequestModal';
import { DetailInfoModal, type DetailInfoData } from '../../../components/common/DetailInfoModal';
import { vn } from '../../../utils/vietnameseTypography';
import {
  BK_SHARK_SEASONS,
  SHARK_STAGES_TIMELINE,
  SHARK_MENTORS
} from '../../../data/activitiesData';

export const BKSharkTab: React.FC = () => {
  const [isInvestorModalOpen, setIsInvestorModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* SECTION 1: BK SHARK HERO STAGE WITH OFFICIAL FINALS 2026 PHOTO BACKDROP */}
      <ScrollReveal direction="up" distance={20} duration={0.65}>
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#BAE6FD]/80 shadow-xl shadow-sky-950/15 min-h-[300px] sm:min-h-[420px] lg:min-h-[460px] flex items-end sm:items-center">
          {/* Full-Bleed Finals Backdrop Photo — framed at 50% 62% to showcase stage LED & finalists */}
          <img
            src="/images/bkic/bkshark_finals_2026.jpg"
            alt="Vòng Chung kết Cuộc thi Khởi nghiệp Sinh viên BK SHARK 2026"
            loading="eager"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[50%_58%] sm:object-[50%_62%] scale-[1.02] select-none pointer-events-none"
          />

          {/* Directional BK-IC Deep-Blue Scrim: high contrast on left copy, vibrant open stage on right */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#05233B]/95 via-[#07426B]/75 to-[#075985]/30 lg:bg-gradient-to-r lg:from-[#05233B]/94 lg:via-[#07426B]/74 lg:to-[#075985]/22 pointer-events-none"
          />

          <div className="relative z-10 w-full p-5 sm:p-10 lg:p-14">
            <div className="max-w-2xl space-y-3.5 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-md bg-white/15 backdrop-blur-md border border-white/25 text-[11px] sm:text-xs font-mono font-bold tracking-[0.12em] text-[#E0F2FE] uppercase">
                <span>SÂN KHẤU PITCHING • BK-IC DUT</span>
              </div>

              <h2 className="text-[26px] sm:text-4xl lg:text-5xl font-black tracking-[-0.03em] leading-[1.14] sm:leading-[1.12] text-white text-balance drop-shadow-xs">
                <span className="whitespace-nowrap">Ý tưởng lớn.</span>{' '}
                <span className="text-[#7DD3FC] whitespace-nowrap">Sân khấu lớn.</span>{' '}
                <span className="whitespace-nowrap">Cơ hội lớn.</span>
              </h2>

              <p className="text-sm sm:text-lg text-sky-50/95 leading-relaxed font-normal max-w-xl text-pretty">
                Sự kiện biểu trưng của <span className="whitespace-nowrap">BK-IC</span> — nơi dự án sinh viên đối thoại, phản biện và thuyết phục hội đồng chuyên gia để đón nhận gói bảo trợ ươm tạo.
              </p>

              <div className="pt-1 sm:pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  to="/activities/bk-shark/2026"
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#E0F2FE] text-[#075985] font-bold text-sm sm:text-base shadow-md shadow-sky-950/20 transition"
                >
                  <span>Khám phá Mùa giải 2026</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 2: HÀNH TRÌNH THAM GIA PITCHING (5 GIAI ĐOẠN — TITLE-ONLY + MODAL) */}
      <ScrollReveal direction="up" distance={20} delay={0.08} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-sm font-mono font-bold uppercase text-[#0284C7] tracking-wider">
              Lộ Trình Sân Khấu
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] text-balance">
              {vn('Hành trình Từ Giảng đường đến Vòng Pitching')}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {SHARK_STAGES_TIMELINE.map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: `GIAI ĐOẠN ${item.step} / 05`,
                    title: item.title,
                    description: item.desc
                  })
                }
                className="group text-left p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#F0F8FF] text-[#0284C7] border border-[#BAE6FD]">
                    {item.step}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                    →
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(item.title)}
                </h4>
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 3: HỘI ĐỒNG CỐ VẤN & CHUYÊN GIA */}
      <ScrollReveal direction="up" distance={20} delay={0.12} duration={0.6}>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
                Hội Đồng Độc Lập
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
                {vn('Hội đồng Chuyên gia & Cố vấn Đồng hành')}
              </h3>
            </div>
            <span className="text-sm text-slate-500">Thẩm định học thuật và mô hình kinh doanh</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {SHARK_MENTORS.map((m, i) => (
              <div
                key={i}
                className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-2 hover:bg-white hover:border-[#38BDF8] hover:shadow-md transition"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-sky-100 text-[#0284C7] font-bold text-base flex items-center justify-center">
                    {m.name.split(' ').slice(-1)[0][0]}
                  </div>
                  <div>
                    <h5 className="text-base font-bold text-[#10182D]">{m.name}</h5>
                    <span className="text-sm text-[#0284C7] font-medium">{m.role}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-200/70 text-sm space-y-0.5 text-slate-600">
                  <p className="text-[13px] text-slate-400 font-medium">{m.org}</p>
                  <p className="font-semibold text-slate-700">Chuyên môn: {m.field}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 4: CÁC MÙA GIẢI BK SHARK & DỰ ÁN TIÊU BIỂU */}
      <ScrollReveal direction="up" distance={20} delay={0.16} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
              Lịch Sử Các Mùa Giải
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
              {vn('Danh mục Các Mùa Sân Khấu BK Shark')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BK_SHARK_SEASONS.map((season) => (
              <div
                key={season.season}
                className="group flex flex-col justify-between h-full rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs hover:border-[#38BDF8] hover:shadow-xl hover:shadow-sky-500/10 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex px-3 py-1 rounded-full text-sm font-bold bg-[#10182D] text-white">
                      MÙA {season.year}
                    </span>
                    <span className="text-[13px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      • Đã trao giải chung cuộc
                    </span>
                  </div>

                  <h4 className="text-lg sm:text-xl font-bold text-[#10182D] leading-snug group-hover:text-[#0284C7] transition">
                    <Link to={`/activities/bk-shark/${season.season}`}>
                      Chủ đề: {season.theme}
                    </Link>
                  </h4>

                  <p className="text-sm text-[#5E6573] leading-relaxed">
                    {season.summary}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-sm">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-xs text-slate-400 block font-medium">Quy mô</span>
                      <span className="font-bold text-[#075985] text-sm sm:text-base">35 Đội thi (140+ SV)</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="text-xs text-slate-400 block font-medium">Vòng Chung kết</span>
                      <span className="font-bold text-[#0284C7] text-sm sm:text-base">Top 7 Đội tranh tài</span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-sm text-slate-500 font-medium">{season.date}</span>
                  <Link
                    to={`/activities/bk-shark/${season.season}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline"
                  >
                    <span>Xem kết quả &amp; Top 7 dự án</span>
                  </Link>
                </div>
              </div>
            ))}

            {/* Upcoming Season Card */}
            <div className="group flex flex-col justify-between h-full rounded-3xl border border-dashed border-sky-300 bg-gradient-to-br from-sky-50/50 via-white to-blue-50/30 p-6 sm:p-7 shadow-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex px-3 py-1 rounded-full text-sm font-bold bg-[#0284C7] text-white">
                    MÙA TIẾP THEO
                  </span>
                  <span className="text-[13px] font-semibold text-[#0284C7] bg-sky-100/70 px-2.5 py-0.5 rounded-full border border-sky-200">
                    • Đang chuẩn bị khởi động
                  </span>
                </div>

                <h4 className="text-lg sm:text-xl font-bold text-[#10182D] leading-snug">
                  BK SHARK: Đấu trường Khởi nghiệp Sinh viên Bách khoa
                </h4>

                <p className="text-sm text-slate-600 leading-relaxed">
                  Mùa giải mới hứa hẹn tiếp tục mở rộng quy mô, nâng cao chất lượng các chuỗi huấn luyện chuyên sâu và kết nối các quỹ đầu tư mạo hiểm đồng hành cùng sinh viên.
                </p>

                <div className="p-3.5 rounded-2xl bg-white border border-sky-100 text-sm text-slate-600 space-y-1">
                  <span className="font-semibold text-[#075985] block">Dành cho Nhà đầu tư &amp; Cố vấn:</span>
                  <p className="text-[13px] text-slate-500">
                    Quý doanh nghiệp và cựu sinh viên quan tâm đồng hành bảo trợ giải thưởng hoặc tham gia Hội đồng Giám khảo có thể gửi đề xuất hợp tác ngay hôm nay.
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm text-slate-400">Dự kiến phát động 2027</span>
                <button
                  onClick={() => setIsInvestorModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline"
                >
                  <span>Đăng ký Đồng hành</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />

      {/* Investor / Mentor Modal */}
      <PartnershipRequestModal
        isOpen={isInvestorModalOpen}
        onClose={() => setIsInvestorModalOpen(false)}
        defaultType="program_sponsor"
      />
    </div>
  );
};

export default BKSharkTab;

