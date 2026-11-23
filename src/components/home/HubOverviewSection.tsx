// BK-IC Digital Hub — Minimalist Innovation Hub Overview & Focus Pillars
// Surface displays concise titles only; clicking any pillar or field opens full structured details modal
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Cpu,
  Rocket,
  Users,
  Lightbulb,
  Handshake,
  BookOpen,
  CalendarClock,
  Info
} from 'lucide-react';
import { ScrollReveal } from '../effects/ScrollReveal';
import { SectionHeading } from '../editorial/SectionHeading';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

const HUB_PILLARS = [
  {
    index: '01',
    tag: 'INNOVATION',
    title: 'Đổi mới sáng tạo & Công nghệ',
    description:
      'Thúc đẩy nghiên cứu khoa học ứng dụng, AI, IoT và chuyển hóa đề tài sinh viên thành giải pháp thực tiễn.',
    points: [
      'Nghiên cứu và phát triển sản phẩm mẫu (Prototype / MVP).',
      'Chuỗi Workshop chuyên sâu về AI, Embedded, IoT và thiết kế sản phẩm.',
      'Kết nối phòng lab và giảng viên hướng dẫn thuộc Trường ĐH Bách khoa.'
    ],
    icon: Cpu,
    to: '/activities/workshop',
    cta: 'Khám phá Workshop'
  },
  {
    index: '02',
    tag: 'ENTREPRENEURSHIP',
    title: 'Khởi nghiệp & Ươm tạo dự án',
    description:
      'Đồng hành phát triển ý tưởng từ giảng đường đến sản phẩm khả thi thông qua đấu trường BK SHARK, mentoring và bảo trợ dự án.',
    points: [
      'Đấu trường khởi nghiệp BK SHARK với cố vấn trực tiếp từ doanh nghiệp.',
      'Hoàn thiện mô hình kinh doanh, Pitch Deck và kỹ năng gọi vốn.',
      'Bảo trợ 100% phi lợi nhuận cho các dự án công nghệ sinh viên DUT.'
    ],
    icon: Rocket,
    to: '/partnership',
    cta: 'Mở Vườn ươm dự án'
  },
  {
    index: '03',
    tag: 'COMMUNITY',
    title: 'Cộng đồng & Mạng lưới kết nối',
    description:
      'Kết nối sinh viên các Khoa ĐH Bách khoa với giảng viên, cựu sinh viên, chuyên gia và hệ sinh thái khởi nghiệp khu vực miền Trung.',
    points: [
      'Đội ngũ 30 thành viên nòng cốt GEN 1 gồm 3 ban: BCN, BĐH và BTV.',
      'Sinh hoạt định kỳ chiều thứ Ba hàng tuần (17:30 – 19:00).',
      'Thành viên Mạng lưới KNĐMST ĐHĐN và đối tác HUB Network Đà Nẵng.'
    ],
    icon: Users,
    to: '/about#album',
    cta: 'Xem đội ngũ GEN 1'
  }
];

const FOCUS_FIELDS = [
  {
    num: '01',
    name: 'Khởi nghiệp & Đổi mới sáng tạo',
    icon: Lightbulb,
    to: '/activities/cuoc-thi',
    cta: 'Xem các cuộc thi',
    points: [
      'Phát triển tư duy khởi nghiệp và tinh thần đổi mới sáng tạo.',
      'Hỗ trợ hình thành, hoàn thiện ý tưởng và mô hình kinh doanh.',
      'Tổ chức sân chơi, cuộc thi tìm kiếm tài năng khởi nghiệp.'
    ]
  },
  {
    num: '02',
    name: 'Nghiên cứu & Phát triển công nghệ',
    icon: Cpu,
    to: '/activities/du-an',
    cta: 'Xem dự án công nghệ',
    points: [
      'Thúc đẩy nghiên cứu khoa học và sáng tạo kỹ thuật sinh viên.',
      'Hỗ trợ thiết kế sản phẩm mẫu, mô hình và giải pháp công nghệ.',
      'Chuyển hóa kết quả nghiên cứu thành ứng dụng thực tế.'
    ]
  },
  {
    num: '03',
    name: 'Ươm tạo & Bảo trợ dự án',
    icon: Rocket,
    to: '/partnership',
    cta: 'Vườn ươm dự án',
    points: [
      'Bảo trợ và đồng hành cùng các nhóm dự án tiềm năng.',
      'Kết nối mentor, chuyên gia kỹ thuật và nguồn lực hỗ trợ.',
      'Chuẩn hóa hồ sơ dự án và chiến lược phát triển sản phẩm.'
    ]
  },
  {
    num: '04',
    name: 'Kết nối Doanh nghiệp & Chuyển giao',
    icon: Handshake,
    to: '/partnership#criteria',
    cta: 'Hình thức hợp tác',
    points: [
      'Gắn kết sinh viên với doanh nghiệp và mạng lưới khởi nghiệp.',
      'Mở rộng cơ hội hợp tác bài toán thực tế, thực tập và việc làm.',
      'Đưa các giải pháp công nghệ sinh viên tiếp cận thị trường.'
    ]
  },
  {
    num: '05',
    name: 'Đào tạo & Phát triển nhân lực',
    icon: BookOpen,
    to: '/activities/workshop',
    cta: 'Chuỗi Workshop',
    points: [
      'Tổ chức khóa tập huấn, workshop chuyên đề và talkshow.',
      'Trang bị kỹ năng quản trị dự án, pitching và phát triển sản phẩm.',
      'Xây dựng đội ngũ sinh viên năng động, có tư duy làm chủ.'
    ]
  }
];

export const HubOverviewSection: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section
      id="overview"
      className="relative py-14 sm:py-18 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Top Minimal Header Row */}
      <ScrollReveal direction="up" distance={16} duration={0.5}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-200/90">
          <SectionHeading
            eyebrow="01 / HỆ SINH THÁI BK-IC"
            title="Trung tâm Đổi mới Sáng tạo Sinh viên Bách khoa"
          />

          <div className="flex flex-wrap items-center gap-4 shrink-0 pb-1">
            <Link
              to="/activities/sinh-hoat"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0284C7] transition"
            >
              <CalendarClock className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>Thứ Ba • 17:30</span>
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0284C7] hover:text-[#075985] transition group"
            >
              <span>Về BK-IC</span>
              <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </ScrollReveal>

      {/* 3 Distinct Bordered Core Pillar Cards (Spaced & Framed) */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {HUB_PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <ScrollReveal
              key={pillar.tag}
              direction="up"
              distance={16}
              delay={0.06 * idx}
              duration={0.5}
              className="h-full"
            >
              <button
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: `${pillar.index} • ${pillar.tag}`,
                    title: pillar.title,
                    description: pillar.description,
                    points: pillar.points,
                    primaryAction: { label: pillar.cta, to: pillar.to }
                  })
                }
                className="group w-full h-full text-left rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-6 cursor-pointer"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#F0F8FF] border border-[#BAE6FD]/80 text-[11px] font-mono font-bold tracking-[0.12em] text-[#075985]">
                      {pillar.index} • {pillar.tag}
                    </span>
                    <div className="h-10 w-10 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD]/80 text-[#075985] flex items-center justify-center group-hover:bg-[#0284C7] group-hover:text-white group-hover:border-[#0284C7] transition-colors">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </div>

                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] group-hover:text-[#0284C7] tracking-tight leading-snug transition-colors">
                    {pillar.title}
                  </h3>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0284C7]">
                  <span className="inline-flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" />
                    <span>Xem chi tiết</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      {/* 5 Minimalist Title-Only Focus Fields (Spaced & Framed) */}
      <ScrollReveal direction="up" distance={14} delay={0.12} duration={0.5}>
        <div className="mt-8 rounded-2xl bg-[#F0F8FF]/70 border border-[#BAE6FD]/70 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#BAE6FD]/60">
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
              05 LĨNH VỰC HOẠT ĐỘNG
            </span>
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Bấm vào từng mục để xem chi tiết
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {FOCUS_FIELDS.map((field) => {
              const Icon = field.icon;
              return (
                <button
                  key={field.num}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: `LĨNH VỰC ${field.num} / 05`,
                      title: field.name,
                      points: field.points,
                      primaryAction: { label: field.cta, to: field.to }
                    })
                  }
                  className="group text-left flex items-center gap-3 rounded-xl bg-white border border-slate-200/90 p-3.5 shadow-2xs hover:border-[#0284C7] hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="h-9 w-9 rounded-lg bg-[#E0F2FE]/80 text-[#075985] flex items-center justify-center shrink-0 group-hover:bg-[#0284C7] group-hover:text-white transition-colors">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-[#0284C7] block leading-none">
                      {field.num}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors line-clamp-2 leading-tight mt-1 block">
                      {field.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
