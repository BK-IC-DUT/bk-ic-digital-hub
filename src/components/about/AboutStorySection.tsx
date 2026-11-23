// BK-IC About Page — Section 02: Minimalist Milestone Timeline (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { Sparkles, Users, ZoomIn, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { ImageLightboxModal } from '../common/ImageLightboxModal';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

const FORMATION_MILESTONES = [
  {
    date: '01 / 2026',
    title: 'Chính thức thành lập & Gia nhập Mạng lưới ĐHĐN',
    desc: 'Ký quyết định thành lập CLB BK-IC dưới sự bảo trợ của Nhà trường và Trung tâm Hỗ trợ Sinh viên & Quan hệ Doanh nghiệp (SSERC DUT), đồng thời gia nhập Mạng lưới CLB Khởi nghiệp Đổi mới sáng tạo Đại học Đà Nẵng.'
  },
  {
    date: '05 / 2026',
    title: 'Dấu ấn BK SHARK 2026 & Ký kết MOU HUB Network',
    desc: 'Phối hợp tổ chức đấu trường khởi nghiệp BK SHARK 2026 quy tụ 35 đội thi (138 sinh viên từ 10 Khoa DUT và 06 trường ĐH tại Đà Nẵng) cùng 4 buổi tập huấn thực chiến; ký MOU chính thức gia nhập HUB Network Đà Nẵng.'
  },
  {
    date: '09 / 2026',
    title: 'Kiện toàn GEN 1 & Chuyển đổi số Liên Chiểu',
    desc: 'Hoàn thiện đội ngũ 30 thành viên nòng cốt GEN 1 thuộc 3 ban (BCN, BĐH, BTV) và đồng tổ chức cuộc thi Ý tưởng Sáng tạo Chuyển đổi số Thanh niên Phường Liên Chiểu 2026.'
  }
];

export const AboutStorySection: React.FC = () => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="story" className="relative scroll-mt-32 py-12 sm:py-16 border-b border-slate-200/90">
      <SectionHeading
        eyebrow="02 / CÂU CHUYỆN HÌNH THÀNH"
        title="Hành trình BK-IC"
      />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Title-Only Timeline Items */}
        <div className="lg:col-span-6">
          <div className="relative pl-6 border-l-2 border-[#BAE6FD] space-y-4">
            {FORMATION_MILESTONES.map((item) => (
              <div key={item.date} className="relative">
                <span className="absolute -left-[31px] top-5 h-3.5 w-3.5 rounded-full bg-[#0284C7] ring-4 ring-[#F0F8FF]" />
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: 'CỘT MỐC HÌNH THÀNH',
                      badge: item.date,
                      title: item.title,
                      description: item.desc
                    })
                  }
                  className="group w-full text-left rounded-2xl border border-slate-200/90 bg-white p-5 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <span className="inline-block text-[11px] font-mono font-bold text-[#0284C7] bg-[#F0F8FF] px-2 py-0.5 rounded">
                      {item.date}
                    </span>
                    <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Official GEN 1 Team Photograph */}
        <div className="lg:col-span-6">
          <div
            onClick={() => setIsLightboxOpen(true)}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-white p-2.5 shadow-sm cursor-zoom-in transition-all duration-300 hover:border-[#0284C7]"
            title="Bấm để xem ảnh chi tiết"
          >
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100">
              <img
                src="/images/bkic/bkic_team_gen1.jpg"
                alt="Tập thể Ban Chủ nhiệm, Ban Điều hành và Ban Thành viên BK-IC GEN 1"
                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/80 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050C1F]/75 backdrop-blur-md text-white text-[10px] font-mono font-bold border border-white/15">
                <Sparkles className="h-3 w-3 text-[#38BDF8]" />
                <span>BK-IC DUT • GEN 1</span>
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity border border-white/15">
                <ZoomIn className="h-3 w-3" />
                <span>Phóng to</span>
              </div>

              <div className="absolute bottom-3 left-3.5 right-3.5 text-white pointer-events-none">
                <p className="text-xs sm:text-sm font-bold leading-snug line-clamp-1">
                  Tập thể Ban Chủ nhiệm, Ban Điều hành &amp; Ban Thành viên BK-IC
                </p>
              </div>
            </div>

            <div className="px-2 pt-2.5 pb-1 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1.5 font-medium">
                <Users className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>Nhiệm kỳ 2025 – 2026</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">DUT • ĐHĐN</span>
            </div>
          </div>
        </div>
      </div>

      <ImageLightboxModal
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        src="/images/bkic/bkic_team_gen1.jpg"
        alt="Tập thể Ban Chủ nhiệm, Ban Điều hành và Ban Thành viên BK-IC GEN 1"
        title="Tập thể Ban Chủ nhiệm, Ban Điều hành & Ban Thành viên BK-IC"
        subtitle="Nhiệm kỳ 2025 – 2026 • Đại học Bách khoa – Đại học Đà Nẵng (DUT)"
        meta="GEN 1 ARCHIVE • BK-IC DUT"
      />
      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
