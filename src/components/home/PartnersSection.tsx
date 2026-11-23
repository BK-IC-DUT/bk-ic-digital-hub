// BK-IC Digital Hub — Partners, Ecosystem & Dual-Pathway Action Hub (1Hub-Inspired)
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Handshake } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { PartnerLogoCard } from './PartnerLogoCard';
import { ScrollReveal } from '../effects/ScrollReveal';
import { HOME_PARTNERS_DATA, type PartnerItem } from '../../data/homeData';

interface PartnersSectionProps {
  partners?: PartnerItem[];
}

const CATEGORIES: Array<PartnerItem['category']> = [
  'Đơn vị bảo trợ',
  'Đối tác chiến lược',
  'Dự án đồng hành'
];

export const PartnersSection: React.FC<PartnersSectionProps> = ({
  partners = HOME_PARTNERS_DATA
}) => {
  return (
    <section
      id="partners"
      className="relative py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Section Header */}
      <ScrollReveal direction="up" distance={18} duration={0.55}>
        <div className="text-center max-w-3xl mx-auto pb-8">
          <SectionHeading
            align="center"
            eyebrow="05 / HỆ SINH THÁI & ĐỐI TÁC"
            title="Mạng lưới Đồng hành"
          />
        </div>
      </ScrollReveal>

      {/* Partner Tiers */}
      <div className="mt-4 space-y-10">
        {CATEGORIES.map((category, catIndex) => {
          const categoryPartners = partners
            .filter((p) => p.category === category)
            .sort((a, b) => a.displayOrder - b.displayOrder);

          if (categoryPartners.length === 0 && category !== 'Dự án đồng hành') return null;

          return (
            <ScrollReveal
              key={category}
              direction="up"
              distance={18}
              delay={0.08 * catIndex}
              duration={0.55}
              className="space-y-4 text-center"
            >
              <div className="flex items-center justify-center gap-3">
                <div className="h-px bg-slate-200 w-12 sm:w-24" />
                <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
                  {category}
                </span>
                <div className="h-px bg-slate-200 w-12 sm:w-24" />
              </div>

              {categoryPartners.length > 0 ? (
                <div className="flex flex-wrap items-stretch justify-center gap-4 max-w-4xl mx-auto">
                  {categoryPartners.map((partner) => (
                    <div
                      key={partner.id}
                      className="w-full sm:w-[270px] max-w-[300px]"
                    >
                      <PartnerLogoCard partner={partner} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="max-w-lg mx-auto rounded-xl border border-dashed border-slate-200 bg-[#F0F8FF]/50 px-5 py-4 text-xs text-slate-500">
                  Cổng tiếp nhận Dự án Đồng hành đang mở cho các nhóm sinh viên công nghệ Bách khoa.{' '}
                  <Link to="/partnership#request-form" className="font-bold text-[#0284C7] hover:underline">
                    Đăng ký ngay
                  </Link>
                </div>
              )}
            </ScrollReveal>
          );
        })}
      </div>

      {/* Dual-Pathway Action Hub (1Hub-Style Clear Audience Pathways: Students vs Partners/Mentors) */}
      <ScrollReveal direction="up" distance={20} delay={0.15} duration={0.6} className="mt-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pathway 1: For DUT Students */}
          <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF] p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white border border-[#BAE6FD] text-[11px] font-mono font-bold uppercase tracking-wider text-[#075985]">
                <GraduationCap className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>DÀNH CHO SINH VIÊN BÁCH KHOA</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
                Tham gia hoạt động &amp; Ươm tạo ý tưởng
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/activities/tuyen-thanh-vien"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-xs sm:text-sm font-bold transition group"
              >
                <span>Tuyển thành viên</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/partnership#request-form"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#0284C7] text-[#075985] text-xs sm:text-sm font-bold transition"
              >
                <span>Nộp hồ sơ dự án</span>
              </Link>
            </div>
          </div>

          {/* Pathway 2: For Enterprises, Experts & Partners */}
          <div className="rounded-2xl border border-slate-800 bg-[#060C1A] text-white p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[11px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                <Handshake className="w-3.5 h-3.5" />
                <span>DÀNH CHO DOANH NGHIỆP &amp; CHUYÊN GIA</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Đồng hành cùng thế hệ kỹ sư sáng tạo
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/partnership"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white hover:bg-[#38BDF8] text-[#050C1F] text-xs sm:text-sm font-bold transition group"
              >
                <span>Kết nối hợp tác</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="mailto:bkic.dut@gmail.com"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 border border-white/15 hover:border-[#38BDF8] text-white text-xs sm:text-sm font-semibold transition"
              >
                <span>bkic.dut@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
