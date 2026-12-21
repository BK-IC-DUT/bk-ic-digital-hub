// BK-IC Digital Hub — Antigravity-Inspired Sticky-Scroll Narrative Showcase
// Left: 4 monumental typographic chapters with scroll/click activation | Right: Sticky morphing visual stage
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

const NARRATIVE_DOMAINS = [
  {
    num: '01',
    tag: 'Innovation',
    title: 'Đổi mới sáng tạo & Công nghệ',
    shortLine: 'Nghiên cứu ứng dụng, AI, IoT và chế tạo sản phẩm mẫu.',
    image: '/images/bkic/bkdn_students.jpg',
    description:
      'Thúc đẩy nghiên cứu khoa học ứng dụng, AI, IoT và chuyển hóa ý tưởng sinh viên Bách khoa thành giải pháp công nghệ thực tiễn.',
    points: [
      'Chuỗi Workshop chuyên sâu về AI, Embedded, IoT và thiết kế sản phẩm.',
      'Hỗ trợ phát triển sản phẩm mẫu (Prototype / MVP) từ phòng lab.',
      'Khuyến khích tư duy sáng tạo giải quyết bài toán kỹ thuật thực tế.'
    ],
    to: '/activities/workshop',
    cta: 'Khám phá Workshop'
  },
  {
    num: '02',
    tag: 'Entrepreneurship',
    title: 'Khởi nghiệp & Đấu trường ý tưởng',
    shortLine: 'Đấu trường BK SHARK và các sân chơi khởi nghiệp quốc gia.',
    image: '/images/bkic/bkshark_ecosim_pitch.jpg',
    description:
      'Xây dựng sân chơi khởi nghiệp chuyên nghiệp giúp sinh viên rèn luyện tư duy kinh doanh, gọi vốn và pitching trước chuyên gia.',
    points: [
      'Đấu trường BK SHARK 2026 quy tụ 35 đội thi (138 sinh viên) và 4 buổi tập huấn thực chiến.',
      'Đồng tổ chức cuộc thi Chuyển đổi số Thanh niên Liên Chiểu 2026.',
      'Kết nối sinh viên DUT tham dự các giải đấu quốc gia & quốc tế.'
    ],
    to: '/activities/cuoc-thi',
    cta: 'Xem các cuộc thi'
  },
  {
    num: '03',
    tag: 'Project Development',
    title: 'Ươm tạo & Phát triển dự án',
    shortLine: 'Đồng hành hoàn thiện mô hình và sản phẩm khả thi.',
    image: '/images/bkic/startup_training.jpg',
    description:
      'Đồng hành cùng các nhóm sinh viên có ý tưởng từ giai đoạn sơ khởi đến khi hoàn thiện mô hình và sản phẩm khả thi.',
    points: [
      'Bảo trợ 100% phi lợi nhuận cho dự án sinh viên ĐH Bách khoa.',
      'Cố vấn trực tiếp từ giảng viên hướng dẫn và mentor chuyên môn.',
      'Rèn luyện kỹ năng quản trị dự án, xây dựng Pitch Deck và thuyết phục.'
    ],
    to: '/partnership',
    cta: 'Vườn ươm dự án'
  },
  {
    num: '04',
    tag: 'Connection',
    title: 'Kết nối Doanh nghiệp & Cộng đồng',
    shortLine: 'Cầu nối giữa sinh viên, chuyên gia và hệ sinh thái khởi nghiệp.',
    image: '/images/bkic/bkshark_danangbooth.jpg',
    description:
      'Cầu nối giữa sinh viên Bách khoa với doanh nghiệp, chuyên gia, cựu sinh viên và mạng lưới đổi mới sáng tạo khu vực.',
    points: [
      'Đơn vị bảo trợ: Trung tâm Hỗ trợ Sinh viên & Quan hệ Doanh nghiệp (SSERC DUT).',
      'Đối tác chiến lược: HUB Network Đà Nẵng và Mạng lưới KNĐMST Đại học Đà Nẵng.',
      'Mở rộng cơ hội hợp tác bài toán doanh nghiệp, cố vấn và tài trợ.'
    ],
    to: '/partnership#criteria',
    cta: 'Kết nối hợp tác'
  }
];

export const HubOverviewSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);
  const activeDomain = NARRATIVE_DOMAINS[activeIdx];

  const openModal = (domain: (typeof NARRATIVE_DOMAINS)[number]) => {
    setSelectedDetail({
      eyebrow: `${domain.num} • ${domain.tag}`,
      title: domain.title,
      image: domain.image,
      description: domain.description,
      points: domain.points,
      primaryAction: { label: domain.cta, to: domain.to }
    });
  };

  return (
    <section
      id="overview"
      className="relative py-14 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Generous Antigravity Section Header */}
      <div className="max-w-3xl space-y-3 mb-8 sm:mb-14 lg:mb-16">
        <span className="text-xs sm:text-sm font-mono font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
          Lĩnh vực hoạt động
        </span>
        <h2 className="text-2xl sm:text-4xl lg:text-[48px] font-black tracking-[-0.03em] leading-[1.14] sm:leading-[1.12] text-[#0F172A] text-balance">
          {vn('Bốn trụ cột kiến tạo hệ sinh thái đổi mới sáng tạo.')}
        </h2>
      </div>

      {/* MOBILE / TABLET (< lg): Purpose-Built Interactive Visual Card + Pill Switcher */}
      <div className="lg:hidden space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {NARRATIVE_DOMAINS.map((domain, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={domain.num}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                  isActive
                    ? 'bg-[#075985] text-white border-[#075985] shadow-xs'
                    : 'bg-white text-[#334155] border-slate-200/90 hover:border-[#0284C7]'
                }`}
              >
                <span className={`font-mono ${isActive ? 'text-[#7DD3FC]' : 'text-[#0284C7]'}`}>
                  {domain.num}
                </span>
                <span>{domain.tag}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => openModal(activeDomain)}
          className="group w-full text-left rounded-3xl overflow-hidden bg-white border border-[#BAE6FD]/80 shadow-lg shadow-sky-900/5 cursor-pointer"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F0F8FF]">
            <AnimatePresence mode="wait">
              <motion.img
                key={activeDomain.num}
                src={activeDomain.image}
                alt={activeDomain.title}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-[#075985]/70 via-transparent to-transparent pointer-events-none" />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-[#075985] text-xs font-mono font-bold shadow-xs">
              {activeDomain.num} / {activeDomain.tag}
            </span>
          </div>

          <div className="p-5 flex items-end justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-[#0F172A] leading-snug text-balance">
                {vn(activeDomain.title)}
              </h3>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0284C7]">
                <span>Xem chi tiết</span>
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* DESKTOP (>= lg): Signature Sticky-Visual Narrative Split (Unchanged) */}
      <div className="hidden lg:grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Interactive Typographic Chapters (5 cols) */}
        <div className="lg:col-span-5 divide-y divide-slate-200/80 border-t border-b border-slate-200/80">
          {NARRATIVE_DOMAINS.map((domain, idx) => {
            const isActive = idx === activeIdx;
            return (
              <motion.div
                key={domain.num}
                onViewportEnter={() => setActiveIdx(idx)}
                viewport={{ amount: 0.7 }}
              >
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    setActiveIdx(idx);
                    openModal(domain);
                  }}
                  className="group w-full text-left py-7 sm:py-8 transition-all cursor-pointer flex items-start gap-5"
                >
                  {/* Active vertical bar */}
                  <div className="pt-1.5 shrink-0">
                    <span
                      className={`block font-mono text-sm font-bold transition-colors ${
                        isActive ? 'text-[#0284C7]' : 'text-slate-300 group-hover:text-[#0284C7]'
                      }`}
                    >
                      {domain.num}
                    </span>
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div
                      className={`text-sm font-semibold uppercase tracking-wider transition-colors ${
                        isActive ? 'text-[#0284C7]' : 'text-slate-400'
                      }`}
                    >
                      {domain.tag}
                    </div>
                    <h3
                      className={`text-2xl sm:text-3xl font-black tracking-tight leading-snug transition-colors ${
                        isActive ? 'text-[#0F172A]' : 'text-slate-400 group-hover:text-[#0F172A]'
                      }`}
                    >
                      {vn(domain.title)}
                    </h3>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="pt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-[#0284C7]"
                      >
                        <span>Xem chi tiết</span>
                      </motion.div>
                    )}
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Right: Sticky Morphing Visual Stage (7 cols) */}
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <div
            onClick={() => openModal(activeDomain)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(activeDomain);
              }
            }}
            className="group relative aspect-[16/11] w-full rounded-[32px] overflow-hidden bg-[#F0F8FF] border border-[#BAE6FD]/80 shadow-xl shadow-sky-900/10 cursor-pointer"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activeDomain.num}
                src={activeDomain.image}
                alt={activeDomain.title}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full object-cover"
              />
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-[#075985]/80 via-[#075985]/15 to-transparent pointer-events-none" />

            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4 text-white">
              <div className="space-y-1">
                <span className="text-sm font-mono font-bold uppercase tracking-widest text-[#BAE6FD]">
                  {activeDomain.num} / {activeDomain.tag}
                </span>
                <div className="text-2xl sm:text-3xl font-black leading-snug">
                  {activeDomain.title}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
