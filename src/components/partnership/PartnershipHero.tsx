// BK-IC Digital Hub — Companion Projects Hero Section
import React from 'react';
import { ArrowRight, Sparkles, Rocket, ShieldCheck, CheckCircle2, Users, Lightbulb } from 'lucide-react';

interface PartnershipHeroProps {
  onRequestClick: () => void;
  onExploreClick: () => void;
}

export const PartnershipHero: React.FC<PartnershipHeroProps> = ({
  onRequestClick,
  onExploreClick
}) => {
  return (
    <section className="relative pt-12 pb-14 md:pt-16 md:pb-20 bg-[#F0F8FF]/60 border-b border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Value Proposition & CTAs */}
          <div className="lg:col-span-7 space-y-5 text-left">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white border border-[#BAE6FD]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-pulse" />
              <span className="text-[11px] font-mono font-bold tracking-[0.14em] text-[#075985] uppercase">
                HỢP TÁC &amp; VƯỜN ƯƠM DỰ ÁN • BK-IC DUT
              </span>
            </div>

            {/* Main Heading */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-[-0.025em] leading-[1.12]">
              Kết nối Hệ sinh thái &amp;{' '}
              <span className="text-[#0284C7]">
                Ươm mầm Dự án Sinh viên
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-sm sm:text-base md:text-lg text-[#334155] leading-relaxed max-w-2xl font-normal">
              Cổng kết nối doanh nghiệp, chuyên gia và các nhóm dự án công nghệ sinh viên ĐH Bách khoa – ĐHĐN; cùng hiện thực hóa ý tưởng nghiên cứu thành giải pháp thực tế.
            </p>

            {/* CTAs */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onRequestClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                <Rocket className="h-4 w-4" />
                <span>Gửi hồ sơ / Đề xuất</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 bg-white hover:border-[#0284C7] text-[#0F172A] hover:text-[#0284C7] text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>7 Hình thức &amp; Tiêu chí</span>
              </button>
            </div>

            {/* Trust Highlights */}
            <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>Bảo trợ từ CLB BK-IC DUT</span>
              </div>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>Cố vấn Giảng viên &amp; Mentor</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#0284C7] shrink-0" />
                <span>100% Phi lợi nhuận vì SV</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Editorial Photo Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-2 shadow-sm">
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src="/images/bkic/bkshark_ecosim_pitch.jpg"
                  alt="Nhóm sinh viên Bách khoa pitching dự án công nghệ tại Sân khấu BK Shark"
                  className="w-full h-72 sm:h-80 object-cover object-center"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/85 via-[#050C1F]/20 to-transparent pointer-events-none" />

                <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 text-[10px] font-mono font-bold text-[#075985] uppercase">
                  <Sparkles className="h-3 w-3 text-[#0284C7]" />
                  <span>Vườn ươm Dự án Công nghệ</span>
                </div>

                <div className="absolute bottom-3.5 left-4 right-4 text-white">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                    BK SHARK &amp; COMPANION PROJECTS
                  </p>
                  <p className="text-sm font-bold text-white leading-snug mt-0.5">
                    Đồng hành từ Prototype đến Sân khấu gọi vốn &amp; Kết nối doanh nghiệp
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
