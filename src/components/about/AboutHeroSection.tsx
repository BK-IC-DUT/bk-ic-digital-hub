// BK-IC About Page — Section 01: Minimalist Hero Introduction (Headline + Click-to-Open Full Dossier Modal)
import React, { useState } from 'react';
import { ImageLightboxModal } from '../common/ImageLightboxModal';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

export const AboutHeroSection: React.FC = () => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [introModal, setIntroModal] = useState<DetailInfoData | null>(null);

  return (
    <section id="intro" className="relative scroll-mt-32 pt-0 sm:pt-2 pb-10 sm:pb-16 border-b border-slate-200/90">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[11px] sm:text-xs font-mono font-bold text-[#075985]">
              <span>ĐOÀN TN – HỘI SV ĐH BÁCH KHOA (DUT)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] sm:text-xs font-mono text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>EST. 01/2026</span>
            </span>
          </div>

          <h2 className="text-[28px] sm:text-4xl lg:text-5xl font-black tracking-[-0.025em] text-[#0F172A] leading-[1.16] sm:leading-[1.14] text-balance">
            {vn('Nơi ý tưởng được khơi nguồn,')}{' '}
            <span className="text-[#0284C7]">{vn('công nghệ được kiến tạo.')}</span>
          </h2>

          {/* Verified Metrics Row */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
            <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD]/80 text-center sm:text-left">
              <span className="text-xl sm:text-3xl font-black text-[#075985] block font-mono">30</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-tight block mt-0.5">Thành viên</span>
            </div>
            <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD]/80 text-center sm:text-left">
              <span className="text-xl sm:text-3xl font-black text-[#0284C7] block font-mono">03</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-tight block mt-0.5">Ban chuyên trách</span>
            </div>
            <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD]/80 text-center sm:text-left">
              <span className="text-xl sm:text-3xl font-black text-[#0F172A] block font-mono">35</span>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-tight block mt-0.5">Đội <span className="whitespace-nowrap">BK SHARK</span></span>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() =>
                setIntroModal({
                  eyebrow: '01 / GIỚI THIỆU TỔ CHỨC',
                  badge: 'BK-IC DUT',
                  title: 'Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo (BK-IC)',
                  image: '/images/bkic/bkic_launch.jpg',
                  paragraphs: [
                    'Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo – Bách Khoa Innovation Club (BK-IC) trực thuộc Đoàn Thanh niên – Hội Sinh viên Trường Đại học Bách khoa, Đại học Đà Nẵng, dưới sự bảo trợ chuyên môn của Trung tâm Hỗ trợ Sinh viên và Quan hệ Doanh nghiệp (SSERC DUT).',
                    'BK-IC xây dựng cầu nối giữa sinh viên kỹ thuật với giảng viên, cựu sinh viên, chuyên gia và doanh nghiệp nhằm ươm tạo ý tưởng, thúc đẩy nghiên cứu ứng dụng và phát triển các dự án khởi nghiệp thực tiễn.'
                  ],
                  meta: [
                    { label: 'Đơn vị chủ quản', value: 'Đoàn TN – Hội SV Trường ĐH Bách khoa (DUT)' },
                    { label: 'Đơn vị bảo trợ', value: 'Trung tâm Hỗ trợ Sinh viên & Quan hệ Doanh nghiệp (SSERC)' }
                  ],
                  highlight: 'BK-IC – Nơi ý tưởng được khơi nguồn, công nghệ được kiến tạo và tương lai được định hình.'
                })
              }
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-sm sm:text-base font-bold transition cursor-pointer"
            >
              <span>Xem giới thiệu chi tiết</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>

        {/* Right Column: Visual Photo Showcase */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white p-2.5 shadow-sm">
            <div
              onClick={() => setIsLightboxOpen(true)}
              className="group/heroimg relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-slate-100 cursor-zoom-in"
              title="Bấm để xem ảnh chi tiết"
            >
              <img
                src="/images/bkic/bkic_launch.jpg"
                alt="Lễ ra mắt Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo BK-IC"
                className="w-full h-full object-cover object-center group-hover/heroimg:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/80 via-transparent to-transparent" />

              <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/70 backdrop-blur-md text-white text-xs font-semibold opacity-0 group-hover/heroimg:opacity-100 transition-opacity border border-white/15">
                <span>Phóng to</span>
              </div>

              <div className="absolute bottom-3 left-3.5 right-3.5 text-white pointer-events-none">
                <span className="text-sm sm:text-base font-bold leading-tight line-clamp-1">
                  Lễ ra mắt chính thức BK-IC DUT
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ImageLightboxModal
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        src="/images/bkic/bkic_launch.jpg"
        alt="Lễ ra mắt Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo BK-IC"
        title="Lễ công bố & Ra mắt chính thức BK-IC"
        subtitle="Đoàn Thanh niên – Hội Sinh viên Trường Đại học Bách khoa, Đại học Đà Nẵng"
        meta="LỄ RA MẮT • BK-IC DUT"
      />
      <DetailInfoModal data={introModal} onClose={() => setIntroModal(null)} />
    </section>
  );
};
